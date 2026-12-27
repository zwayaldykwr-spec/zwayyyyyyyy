import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Request, Response } from 'express';
import { createDefaultCmsState } from '../src/data/defaultCmsState.ts';
import type {
  AuditLogEntry,
  CmsReviewItem,
  CmsSiteData,
} from '../src/types/cms.ts';
import type { ReviewRecord } from '../src/utils/reviews.ts';

interface ReviewsModerationState {
  hiddenIds: string[];
  deletedIds: string[];
  overrides: Record<
    string,
    {
      client_name?: string;
      project_type?: string;
      rating?: number;
      comment?: string;
      avatarSrc?: string;
      is_approved?: boolean;
      order?: number;
    }
  >;
  adminAdded: CmsReviewItem[];
  customOrder: string[];
}

interface StoredSnapshot {
  id: string;
  auditId: string;
  timestamp: string;
  summary: string;
  cmsBefore: CmsSiteData;
  reviewsModBefore: ReviewsModerationState;
}

const DEFAULT_REVIEWS_MODERATION: ReviewsModerationState = {
  hiddenIds: [],
  deletedIds: [],
  overrides: {},
  adminAdded: [],
  customOrder: [],
};

function atomicWriteJson(filePath: string, data: unknown): void {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function deepMergeDefault<T extends Record<string, unknown>>(
  base: T,
  stored: Partial<T>
): T {
  const result = { ...base };
  for (const key of Object.keys(base) as Array<keyof T>) {
    const val = stored[key];
    if (val === undefined || val === null) continue;
    if (
      typeof base[key] === 'object' &&
      !Array.isArray(base[key]) &&
      typeof val === 'object' &&
      !Array.isArray(val)
    ) {
      result[key] = deepMergeDefault(
        base[key] as Record<string, unknown>,
        val as Record<string, unknown>
      ) as T[keyof T];
    } else {
      result[key] = val as T[keyof T];
    }
  }
  return result;
}

export class CmsStore {
  private readonly cmsPath: string;
  private readonly moderationPath: string;
  private readonly auditPath: string;
  private readonly snapshotsPath: string;
  private readonly sseClients = new Set<Response>();
  private readonly supabaseBaseUrl: string | null;
  private readonly supabaseServiceKey: string;

  constructor(
    dataDir: string,
    options?: {
      supabaseBaseUrl?: string | null;
      supabaseServiceKey?: string;
    }
  ) {
    this.cmsPath = path.join(dataDir, 'cms-store.json');
    this.moderationPath = path.join(dataDir, 'reviews-moderation.json');
    this.auditPath = path.join(dataDir, 'audit-log.json');
    this.snapshotsPath = path.join(dataDir, 'cms-snapshots.json');
    this.supabaseBaseUrl = options?.supabaseBaseUrl || null;
    this.supabaseServiceKey = options?.supabaseServiceKey || '';
    this.ensureInitialized();
  }

  private ensureInitialized(): void {
    if (!fs.existsSync(this.cmsPath)) {
      atomicWriteJson(this.cmsPath, createDefaultCmsState());
    }
    if (!fs.existsSync(this.moderationPath)) {
      atomicWriteJson(this.moderationPath, DEFAULT_REVIEWS_MODERATION);
    }
    if (!fs.existsSync(this.auditPath)) {
      atomicWriteJson(this.auditPath, []);
    }
    if (!fs.existsSync(this.snapshotsPath)) {
      atomicWriteJson(this.snapshotsPath, []);
    }
  }

  public getCmsData(): CmsSiteData {
    const defaults = createDefaultCmsState();
    try {
      if (!fs.existsSync(this.cmsPath)) return defaults;
      const raw = fs.readFileSync(this.cmsPath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<CmsSiteData>;
      return deepMergeDefault(
        defaults as unknown as Record<string, unknown>,
        parsed as unknown as Record<string, unknown>
      ) as unknown as CmsSiteData;
    } catch {
      return defaults;
    }
  }

  public saveCmsData(
    nextData: CmsSiteData,
    meta: {
      actorEmail: string;
      action: AuditLogEntry['action'];
      entityType: string;
      entityId?: string;
      summary: string;
      recordSnapshot?: boolean;
    }
  ): CmsSiteData {
    const before = this.getCmsData();
    const stamped: CmsSiteData = {
      ...nextData,
      version: (before.version || 1) + 1,
      updatedAt: new Date().toISOString(),
    };
    atomicWriteJson(this.cmsPath, stamped);

    const auditId = this.appendAuditLog({
      actorEmail: meta.actorEmail,
      action: meta.action,
      entityType: meta.entityType,
      entityId: meta.entityId,
      summary: meta.summary,
      canRestore: meta.recordSnapshot !== false,
    });

    if (meta.recordSnapshot !== false) {
      this.saveSnapshot(auditId, meta.summary, before, this.getReviewsModeration());
    }

    this.broadcastUpdate('cms', { version: stamped.version, updatedAt: stamped.updatedAt });
    void this.syncCmsToSupabaseIfConfigured(stamped);
    return stamped;
  }

  public getReviewsModeration(): ReviewsModerationState {
    try {
      if (!fs.existsSync(this.moderationPath)) {
        return { ...DEFAULT_REVIEWS_MODERATION };
      }
      const raw = fs.readFileSync(this.moderationPath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<ReviewsModerationState>;
      return {
        hiddenIds: Array.isArray(parsed.hiddenIds) ? parsed.hiddenIds : [],
        deletedIds: Array.isArray(parsed.deletedIds) ? parsed.deletedIds : [],
        overrides: parsed.overrides && typeof parsed.overrides === 'object' ? parsed.overrides : {},
        adminAdded: Array.isArray(parsed.adminAdded) ? parsed.adminAdded : [],
        customOrder: Array.isArray(parsed.customOrder) ? parsed.customOrder : [],
      };
    } catch {
      return { ...DEFAULT_REVIEWS_MODERATION };
    }
  }

  public saveReviewsModeration(
    next: ReviewsModerationState,
    meta: {
      actorEmail: string;
      action: AuditLogEntry['action'];
      entityId?: string;
      summary: string;
    }
  ): ReviewsModerationState {
    const cmsBefore = this.getCmsData();
    const modBefore = this.getReviewsModeration();
    atomicWriteJson(this.moderationPath, next);

    const auditId = this.appendAuditLog({
      actorEmail: meta.actorEmail,
      action: meta.action,
      entityType: 'review',
      entityId: meta.entityId,
      summary: meta.summary,
      canRestore: true,
    });

    this.saveSnapshot(auditId, meta.summary, cmsBefore, modBefore);
    this.broadcastUpdate('reviews', { updatedAt: new Date().toISOString() });
    return next;
  }

  /**
   * Merges external/backup reviews with admin overrides, additions, hiding, deletions, and order.
   */
  public mergeReviewsForAdmin(baseReviews: ReadonlyArray<ReviewRecord>): CmsReviewItem[] {
    const mod = this.getReviewsModeration();
    const deletedSet = new Set(mod.deletedIds);
    const hiddenSet = new Set(mod.hiddenIds);
    const byId = new Map<string, CmsReviewItem>();

    baseReviews.forEach((rev, idx) => {
      if (deletedSet.has(rev.id)) return;
      const ov = mod.overrides[rev.id];
      const isApproved =
        ov?.is_approved !== undefined ? ov.is_approved : !hiddenSet.has(rev.id) && rev.is_approved;
      byId.set(rev.id, {
        id: rev.id,
        client_name: ov?.client_name ?? rev.client_name,
        project_type: ov?.project_type ?? rev.project_type,
        rating: ov?.rating ?? rev.rating,
        comment: ov?.comment ?? rev.comment,
        avatarSrc: ov?.avatarSrc ?? '',
        is_approved: isApproved,
        created_at: rev.created_at,
        order: ov?.order ?? idx,
        source: rev.id.startsWith('local-') ? 'visitor' : 'supabase',
      });
    });

    for (const added of mod.adminAdded) {
      if (deletedSet.has(added.id)) continue;
      const ov = mod.overrides[added.id];
      byId.set(added.id, {
        ...added,
        client_name: ov?.client_name ?? added.client_name,
        project_type: ov?.project_type ?? added.project_type,
        rating: ov?.rating ?? added.rating,
        comment: ov?.comment ?? added.comment,
        avatarSrc: ov?.avatarSrc ?? added.avatarSrc ?? '',
        is_approved: ov?.is_approved !== undefined ? ov.is_approved : added.is_approved,
        order: ov?.order ?? added.order,
        source: 'admin',
      });
    }

    const list = Array.from(byId.values());
    if (mod.customOrder.length > 0) {
      const rank = new Map(mod.customOrder.map((id, i) => [id, i]));
      list.sort((a, b) => {
        const ra = rank.has(a.id) ? rank.get(a.id)! : 999999;
        const rb = rank.has(b.id) ? rank.get(b.id)! : 999999;
        if (ra !== rb) return ra - rb;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
    } else {
      list.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    }

    return list.map((item, idx) => ({ ...item, order: idx }));
  }

  public mergeReviewsForPublic(baseReviews: ReadonlyArray<ReviewRecord>): CmsReviewItem[] {
    return this.mergeReviewsForAdmin(baseReviews).filter((r) => r.is_approved);
  }

  private buildSupabaseAdminHeaders(includeJson = false): Record<string, string> {
    const headers: Record<string, string> = {
      apikey: this.supabaseServiceKey,
    };
    // Legacy service_role JWTs use Authorization: Bearer; new sb_secret_ keys authenticate via apikey.
    if (!this.supabaseServiceKey.startsWith('sb_secret_')) {
      headers.Authorization = `Bearer ${this.supabaseServiceKey}`;
    }
    if (includeJson) {
      headers['Content-Type'] = 'application/json';
    }
    return headers;
  }

  public async tryDeleteSupabaseReview(id: string): Promise<void> {
    if (!this.supabaseBaseUrl || !this.supabaseServiceKey) return;
    if (id.startsWith('admin-') || id.startsWith('local-')) return;
    try {
      await fetch(
        `${this.supabaseBaseUrl}/rest/v1/reviews?id=eq.${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
          headers: this.buildSupabaseAdminHeaders(false),
        }
      );
    } catch {
      // Ignore network/RLS error; server moderation overlay guarantees deletion immediately
    }
  }

  public async tryUpdateSupabaseReview(
    id: string,
    patch: Partial<{ client_name: string; project_type: string; rating: number; comment: string; is_approved: boolean }>
  ): Promise<void> {
    if (!this.supabaseBaseUrl || !this.supabaseServiceKey) return;
    if (id.startsWith('admin-') || id.startsWith('local-')) return;
    try {
      await fetch(
        `${this.supabaseBaseUrl}/rest/v1/reviews?id=eq.${encodeURIComponent(id)}`,
        {
          method: 'PATCH',
          headers: this.buildSupabaseAdminHeaders(true),
          body: JSON.stringify(patch),
        }
      );
    } catch {
      // Ignore network/RLS error; server moderation overlay guarantees update immediately
    }
  }

  private async syncCmsToSupabaseIfConfigured(data: CmsSiteData): Promise<void> {
    if (!this.supabaseBaseUrl || !this.supabaseServiceKey) return;
    try {
      await fetch(`${this.supabaseBaseUrl}/rest/v1/cms_store`, {
        method: 'POST',
        headers: {
          ...this.buildSupabaseAdminHeaders(true),
          Prefer: 'resolution=merge-duplicates',
        },
        body: JSON.stringify({
          id: 'main',
          payload: data,
          updated_at: data.updatedAt,
        }),
      });
    } catch {
      // Non-fatal: local persistent JSON store remains authoritative
    }
  }

  public getAuditLogs(): AuditLogEntry[] {
    try {
      if (!fs.existsSync(this.auditPath)) return [];
      const raw = fs.readFileSync(this.auditPath, 'utf8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as AuditLogEntry[]) : [];
    } catch {
      return [];
    }
  }

  public appendAuditLog(
    entry: Omit<AuditLogEntry, 'id' | 'timestamp'>
  ): string {
    const id = `audit-${crypto.randomUUID()}`;
    const fullEntry: AuditLogEntry = {
      id,
      timestamp: new Date().toISOString(),
      ...entry,
    };
    const existing = this.getAuditLogs();
    atomicWriteJson(this.auditPath, [fullEntry, ...existing].slice(0, 300));
    return id;
  }

  private readSnapshots(): StoredSnapshot[] {
    try {
      if (!fs.existsSync(this.snapshotsPath)) return [];
      const raw = fs.readFileSync(this.snapshotsPath, 'utf8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as StoredSnapshot[]) : [];
    } catch {
      return [];
    }
  }

  private saveSnapshot(
    auditId: string,
    summary: string,
    cmsBefore: CmsSiteData,
    reviewsModBefore: ReviewsModerationState
  ): void {
    const existing = this.readSnapshots();
    const snap: StoredSnapshot = {
      id: `snap-${crypto.randomUUID()}`,
      auditId,
      timestamp: new Date().toISOString(),
      summary,
      cmsBefore,
      reviewsModBefore,
    };
    atomicWriteJson(this.snapshotsPath, [snap, ...existing].slice(0, 40));
  }

  public restoreAuditSnapshot(
    auditId: string,
    actorEmail: string
  ): { ok: true; cms: CmsSiteData } | { ok: false; error: string } {
    const snapshots = this.readSnapshots();
    const snap = snapshots.find((s) => s.auditId === auditId);
    if (!snap) {
      return { ok: false, error: 'لم يتم العثور على نسخة احتياطية قابلة للاستعادة لهذا التعديل.' };
    }
    const currentCms = this.getCmsData();
    const restoredCms: CmsSiteData = {
      ...snap.cmsBefore,
      version: (currentCms.version || 1) + 1,
      updatedAt: new Date().toISOString(),
    };
    atomicWriteJson(this.cmsPath, restoredCms);
    atomicWriteJson(this.moderationPath, snap.reviewsModBefore);

    this.appendAuditLog({
      actorEmail,
      action: 'restore',
      entityType: 'snapshot',
      entityId: auditId,
      summary: `استعادة الحالة السابقة قبل: ${snap.summary}`,
      canRestore: false,
    });

    this.broadcastUpdate('cms', { version: restoredCms.version, updatedAt: restoredCms.updatedAt });
    this.broadcastUpdate('reviews', { updatedAt: restoredCms.updatedAt });
    void this.syncCmsToSupabaseIfConfigured(restoredCms);
    return { ok: true, cms: restoredCms };
  }

  public subscribeEvents(req: Request, res: Response): void {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    const cms = this.getCmsData();
    res.write(
      `data: ${JSON.stringify({ topic: 'connected', version: cms.version, updatedAt: cms.updatedAt })}\n\n`
    );

    this.sseClients.add(res);
    const heartbeat = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {
        clearInterval(heartbeat);
        this.sseClients.delete(res);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(heartbeat);
      this.sseClients.delete(res);
    });
  }

  public broadcastUpdate(topic: 'cms' | 'reviews', payload: Record<string, unknown>): void {
    const msg = `data: ${JSON.stringify({ topic, ...payload })}\n\n`;
    for (const client of this.sseClients) {
      try {
        client.write(msg);
      } catch {
        this.sseClients.delete(client);
      }
    }
  }
}
