import { createDefaultCmsState } from '../data/defaultCmsState';
import type {
  AdminUserProfile,
  AuditLogEntry,
  CmsReviewItem,
  CmsSiteData,
  MediaLibraryItem,
} from '../types/cms';
import { isValidEmail, sanitizeText, validateNewPassword } from '../utils/cmsValidation';
import { resolveSupabaseClientConfig } from '../utils/reviewsClient';
import type { AuthStatusResponse, DashboardSummaryResponse } from './api';

const STORAGE_BUCKET = 'zawaya-media';
const SESSION_KEY = 'zawaya_sb_admin_refresh_v1';
const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
]);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

interface SupabaseSessionState {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  user: {
    id: string;
    email: string;
    updatedAt: string;
    lastLoginAt?: string;
  };
  rememberMe: boolean;
}

let memorySession: SupabaseSessionState | null = null;

function getConfig() {
  const viteEnv =
    typeof import.meta !== 'undefined' &&
    typeof (import.meta as { env?: Record<string, string | undefined> }).env === 'object'
      ? (import.meta as { env?: Record<string, string | undefined> }).env
      : undefined;
  const resolved = resolveSupabaseClientConfig(viteEnv);
  if (!resolved.baseUrl || !resolved.apiKey) {
    throw new Error('إعدادات الاتصال بـ Supabase غير مكتملة.');
  }
  return { baseUrl: resolved.baseUrl, apiKey: resolved.apiKey };
}

function authHeaders(accessToken?: string, extra?: Record<string, string>): Record<string, string> {
  const { apiKey } = getConfig();
  return {
    apikey: apiKey,
    Authorization: `Bearer ${accessToken || apiKey}`,
    Accept: 'application/json',
    ...extra,
  };
}

function persistRefreshTokenIfAllowed(state: SupabaseSessionState | null): void {
  if (typeof window === 'undefined' || typeof window.sessionStorage === 'undefined') return;
  try {
    if (state && state.rememberMe && state.refreshToken) {
      window.sessionStorage.setItem(SESSION_KEY, state.refreshToken);
    } else {
      window.sessionStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore restricted storage
  }
}

function readStoredRefreshToken(): string | null {
  if (typeof window === 'undefined' || typeof window.sessionStorage === 'undefined') return null;
  try {
    return window.sessionStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

function clearSession(): void {
  memorySession = null;
  persistRefreshTokenIfAllowed(null);
}

function mapSupabaseAuthError(rawMsg?: string, status?: number): string {
  const lower = (rawMsg || '').toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
  }
  if (lower.includes('email not confirmed')) {
    return 'يرجى تأكيد البريد الإلكتروني للحساب من لوحة تحكم Supabase → Authentication → Users.';
  }
  if (lower.includes('rate limit') || status === 429) {
    return 'تم تجاوز عدد المحاولات المسموح. يرجى الانتظار قليلاً ثم المحاولة.';
  }
  if (lower.includes('row-level security') || status === 403) {
    return 'هذا الحساب غير مخوّل بصلاحيات المدير في قاعدة البيانات (admin_users).';
  }
  return rawMsg?.trim() || 'تعذر تنفيذ الطلب. يرجى المحاولة مرة أخرى.';
}

export class SupabaseAdminError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'SupabaseAdminError';
    this.status = status;
  }
}

async function verifyIsAllowlistedAdmin(userId: string, accessToken: string): Promise<boolean> {
  const { baseUrl } = getConfig();
  const res = await fetch(
    `${baseUrl}/rest/v1/admin_users?user_id=eq.${encodeURIComponent(userId)}&select=user_id`,
    {
      method: 'GET',
      headers: authHeaders(accessToken),
      cache: 'no-store',
    }
  );
  if (!res.ok) return false;
  const rows = (await res.json().catch(() => [])) as unknown[];
  return Array.isArray(rows) && rows.length > 0;
}

async function refreshSessionIfNeeded(): Promise<SupabaseSessionState> {
  if (memorySession && Date.now() < memorySession.expiresAt - 30_000) {
    return memorySession;
  }

  const refreshToken = memorySession?.refreshToken || readStoredRefreshToken();
  if (!refreshToken) {
    clearSession();
    throw new SupabaseAdminError('انتهت صلاحية الجلسة. يرجى تسجيل الدخول مجدداً.', 401);
  }

  const { baseUrl, apiKey } = getConfig();
  const res = await fetch(`${baseUrl}/auth/v1/token?grant_type=refresh_token`, {
    method: 'POST',
    headers: {
      apikey: apiKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });

  if (!res.ok) {
    clearSession();
    throw new SupabaseAdminError('انتهت صلاحية الجلسة. يرجى تسجيل الدخول مجدداً.', 401);
  }

  const data = (await res.json()) as {
    access_token: string;
    refresh_token: string;
    expires_in: number;
    user: { id: string; email?: string; updated_at?: string; last_sign_in_at?: string };
  };

  const isAdmin = await verifyIsAllowlistedAdmin(data.user.id, data.access_token);
  if (!isAdmin) {
    clearSession();
    throw new SupabaseAdminError('هذا الحساب غير مصرح له بالدخول إلى لوحة التحكم.', 403);
  }

  memorySession = {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
    user: {
      id: data.user.id,
      email: data.user.email || '',
      updatedAt: data.user.updated_at || new Date().toISOString(),
      lastLoginAt: data.user.last_sign_in_at,
    },
    rememberMe: memorySession?.rememberMe ?? true,
  };
  persistRefreshTokenIfAllowed(memorySession);
  return memorySession;
}

function collectCmsImageUsage(cms: CmsSiteData): Map<string, string[]> {
  const usage = new Map<string, string[]>();
  const add = (url: string | undefined, label: string) => {
    if (!url || typeof url !== 'string') return;
    const clean = url.trim();
    if (!clean) return;
    const list = usage.get(clean) || [];
    if (!list.includes(label)) list.push(label);
    usage.set(clean, list);
  };

  add(cms.hero.backgroundImage, 'خلفية الواجهة الرئيسية');
  add(cms.beyondSection.imageSrc, 'قسم ما وراء الخيال');
  add(cms.footer.backgroundImage, 'خلفية التذييل');
  add(cms.settings.logoPrimarySrc, 'الشعار الرئيسي');
  add(cms.settings.logoSecondarySrc, 'الشعار الثانوي');
  add(cms.settings.faviconSrc, 'أيقونة المتصفح');

  cms.services.forEach((s) => {
    add(s.imageSrc, `خدمة: ${s.title}`);
    add(s.posterSrc, `غلاف خدمة: ${s.title}`);
  });
  cms.sectors.forEach((sec) => add(sec.thumbnail, `قطاع: ${sec.title}`));
  cms.projects.forEach((p) => {
    p.images.forEach((img) => add(img.src, `مشروع: ${p.title}`));
  });
  cms.partners.forEach((p) => add(p.logoSrc, `شريك: ${p.name}`));
  cms.testimonials.forEach((t) => add(t.avatarSrc, `رأي: ${t.clientName}`));
  cms.gallery.forEach((g) => add(g.src, `المعرض: ${g.title || 'صورة'}`));

  return usage;
}

function listBuiltinMedia(cms: CmsSiteData): MediaLibraryItem[] {
  const usage = collectCmsImageUsage(cms);
  const items: MediaLibraryItem[] = [];
  for (const [url, usedBy] of usage.entries()) {
    if (url.includes(`/storage/v1/object/public/${STORAGE_BUCKET}/`)) continue;
    const filename = url.split('/').pop()?.split('?')[0] || url;
    const section = url.includes('/logo/')
      ? 'brand'
      : url.includes('/hero/')
        ? 'hero'
        : url.includes('/projects/')
          ? 'projects'
          : url.includes('/sectors/')
            ? 'sectors'
            : 'general';
    items.push({
      id: `builtin-${filename}-${items.length}`,
      url,
      filename,
      section,
      mimeType: url.endsWith('.png')
        ? 'image/png'
        : url.endsWith('.svg')
          ? 'image/svg+xml'
          : url.endsWith('.webp')
            ? 'image/webp'
            : 'image/jpeg',
      sizeBytes: 0,
      uploadedAt: cms.updatedAt,
      isBuiltin: true,
      inUse: usedBy.length > 0,
      usedBy,
    });
  }
  return items;
}

function sanitizeStorageFilename(original: string, section: string): string {
  const safeSection = section.toLowerCase().replace(/[^a-z0-9-]/g, '') || 'general';
  const extMatch = original.toLowerCase().match(/\.(jpg|jpeg|png|webp|svg)$/);
  const ext = extMatch ? (extMatch[1] === 'jpeg' ? 'jpg' : extMatch[1]) : 'png';
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return `${safeSection}-${unique}.${ext}`;
}

async function appendAuditLog(
  session: SupabaseSessionState,
  entry: {
    action: AuditLogEntry['action'];
    entityType: string;
    entityId?: string;
    summary: string;
    canRestore?: boolean;
    snapshotBefore?: CmsSiteData | null;
  }
): Promise<void> {
  try {
    const { baseUrl } = getConfig();
    const id = `audit-${crypto.randomUUID()}`;
    await fetch(`${baseUrl}/rest/v1/cms_audit_log`, {
      method: 'POST',
      headers: authHeaders(session.accessToken, {
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      }),
      body: JSON.stringify({
        id,
        timestamp: new Date().toISOString(),
        actor_email: session.user.email,
        action: entry.action,
        entity_type: entry.entityType,
        entity_id: entry.entityId || null,
        summary: sanitizeText(entry.summary, 240),
        can_restore: Boolean(entry.canRestore && entry.snapshotBefore),
        snapshot_before: entry.snapshotBefore || null,
      }),
    });
  } catch {
    // Non-fatal if audit table is missing
  }
}

async function fetchCmsDirect(accessToken?: string): Promise<CmsSiteData> {
  const { baseUrl } = getConfig();
  const res = await fetch(
    `${baseUrl}/rest/v1/cms_store?id=eq.main&select=payload,updated_at&limit=1`,
    {
      method: 'GET',
      headers: authHeaders(accessToken),
      cache: 'no-store',
    }
  );
  if (res.ok) {
    const rows = (await res.json().catch(() => [])) as Array<{ payload?: CmsSiteData }>;
    if (rows?.[0]?.payload && Array.isArray(rows[0].payload.sections)) {
      return rows[0].payload;
    }
  }
  return createDefaultCmsState();
}

async function fetchAllReviewsAsAdmin(accessToken: string): Promise<CmsReviewItem[]> {
  const { baseUrl } = getConfig();
  const res = await fetch(
    `${baseUrl}/rest/v1/reviews?select=id,client_name,project_type,rating,comment,is_approved,created_at&order=created_at.desc&limit=300`,
    {
      method: 'GET',
      headers: authHeaders(accessToken),
      cache: 'no-store',
    }
  );
  if (!res.ok) {
    throw new SupabaseAdminError(
      'تعذر تحميل التقييمات. تأكد من تنفيذ ملف SQL الخاص بإعداد Supabase.',
      res.status
    );
  }
  const rows = (await res.json().catch(() => [])) as Array<Record<string, unknown>>;
  return rows.map((row, idx) => ({
    id: String(row.id || ''),
    client_name: String(row.client_name || ''),
    project_type: String(row.project_type || 'ديكورات داخلية'),
    rating: Math.min(5, Math.max(1, Math.round(Number(row.rating) || 5))),
    comment: String(row.comment || ''),
    avatarSrc: '',
    is_approved: row.is_approved !== false,
    created_at: String(row.created_at || new Date().toISOString()),
    order: idx,
    source: 'supabase',
  }));
}

async function fetchStorageMediaItems(
  accessToken: string,
  cms: CmsSiteData
): Promise<MediaLibraryItem[]> {
  const { baseUrl } = getConfig();
  const usage = collectCmsImageUsage(cms);
  const uploaded: MediaLibraryItem[] = [];

  try {
    const res = await fetch(`${baseUrl}/storage/v1/object/list/${STORAGE_BUCKET}`, {
      method: 'POST',
      headers: authHeaders(accessToken, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        limit: 200,
        offset: 0,
        sortBy: { column: 'created_at', order: 'desc' },
      }),
    });
    if (res.ok) {
      const files = (await res.json().catch(() => [])) as Array<{
        name?: string;
        id?: string;
        created_at?: string;
        metadata?: { size?: number; mimetype?: string };
      }>;
      for (const file of files) {
        if (!file.name || file.name.startsWith('.')) continue;
        const url = `${baseUrl}/storage/v1/object/public/${STORAGE_BUCKET}/${encodeURIComponent(file.name)}`;
        const usedBy = usage.get(url) || [];
        const section = file.name.split('-')[0] || 'general';
        uploaded.push({
          id: `storage-${file.id || file.name}`,
          url,
          filename: file.name,
          section,
          mimeType: file.metadata?.mimetype || 'image/webp',
          sizeBytes: Number(file.metadata?.size || 0),
          uploadedAt: file.created_at || new Date().toISOString(),
          isBuiltin: false,
          inUse: usedBy.length > 0,
          usedBy,
        });
      }
    }
  } catch {
    // Non-fatal if bucket not created yet
  }

  return [...uploaded, ...listBuiltinMedia(cms)];
}

export const supabaseAdminApi = {
  async getAuthStatus(): Promise<AuthStatusResponse> {
    const storedRefresh = readStoredRefreshToken();
    if (!memorySession && !storedRefresh) {
      return { configured: true, authenticated: false, user: null };
    }
    try {
      const session = await refreshSessionIfNeeded();
      return {
        configured: true,
        authenticated: true,
        user: {
          email: session.user.email,
          updatedAt: session.user.updatedAt,
          lastLoginAt: session.user.lastLoginAt,
        },
      };
    } catch {
      return { configured: true, authenticated: false, user: null };
    }
  },

  async login(
    email: string,
    password: string,
    rememberMe: boolean
  ): Promise<{ ok: boolean; user: AdminUserProfile }> {
    const { baseUrl, apiKey } = getConfig();
    const res = await fetch(`${baseUrl}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        apikey: apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      error_description?: string;
      msg?: string;
      user?: { id: string; email?: string; updated_at?: string; last_sign_in_at?: string };
    };

    if (!res.ok || !data.access_token || !data.user?.id) {
      throw new SupabaseAdminError(
        mapSupabaseAuthError(data.error_description || data.msg, res.status),
        res.status || 401
      );
    }

    const isAdmin = await verifyIsAllowlistedAdmin(data.user.id, data.access_token);
    if (!isAdmin) {
      // Immediately revoke non-admin token
      await fetch(`${baseUrl}/auth/v1/logout`, {
        method: 'POST',
        headers: authHeaders(data.access_token),
      }).catch(() => undefined);
      throw new SupabaseAdminError(
        'هذا الحساب غير مضاف إلى قائمة المديرين المصرّح لهم (public.admin_users). يرجى تنفيذ ملف SQL في Supabase.',
        403
      );
    }

    memorySession = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || '',
      expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
      user: {
        id: data.user.id,
        email: data.user.email || email.trim().toLowerCase(),
        updatedAt: data.user.updated_at || new Date().toISOString(),
        lastLoginAt: data.user.last_sign_in_at,
      },
      rememberMe,
    };
    persistRefreshTokenIfAllowed(memorySession);

    await appendAuditLog(memorySession, {
      action: 'auth',
      entityType: 'session',
      summary: 'تسجيل دخول ناجح إلى لوحة التحكم (Supabase Auth)',
    });

    return {
      ok: true,
      user: {
        email: memorySession.user.email,
        updatedAt: memorySession.user.updatedAt,
        lastLoginAt: memorySession.user.lastLoginAt,
      },
    };
  },

  async logout(): Promise<void> {
    if (memorySession?.accessToken) {
      try {
        const { baseUrl } = getConfig();
        await fetch(`${baseUrl}/auth/v1/logout`, {
          method: 'POST',
          headers: authHeaders(memorySession.accessToken),
        });
      } catch {
        // Ignore network errors during logout
      }
    }
    clearSession();
  },

  async requestRecovery(email: string): Promise<{ ok: boolean; message: string }> {
    const cleanEmail = email.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      throw new SupabaseAdminError('يرجى إدخال بريد إلكتروني صحيح.', 400);
    }
    const { baseUrl, apiKey } = getConfig();
    await fetch(`${baseUrl}/auth/v1/recover`, {
      method: 'POST',
      headers: {
        apikey: apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: cleanEmail }),
    });
    return {
      ok: true,
      message:
        'إذا كان البريد الإلكتروني مسجلاً في Supabase Auth، فقد أُرسل رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.',
    };
  },

  async changeEmail(currentPassword: string, newEmail: string): Promise<{ ok: boolean; email: string }> {
    const session = await refreshSessionIfNeeded();
    const cleanNewEmail = newEmail.trim().toLowerCase();
    if (!isValidEmail(cleanNewEmail)) {
      throw new SupabaseAdminError('صيغة البريد الإلكتروني الجديد غير صحيحة.', 400);
    }
    // Verify current password first
    await this.login(session.user.email, currentPassword, session.rememberMe);
    const verifiedSession = await refreshSessionIfNeeded();

    const { baseUrl } = getConfig();
    const res = await fetch(`${baseUrl}/auth/v1/user`, {
      method: 'PUT',
      headers: authHeaders(verifiedSession.accessToken, {
        'Content-Type': 'application/json',
      }),
      body: JSON.stringify({ email: cleanNewEmail }),
    });
    const data = (await res.json().catch(() => ({}))) as { msg?: string; error_description?: string };
    if (!res.ok) {
      throw new SupabaseAdminError(
        mapSupabaseAuthError(data.error_description || data.msg, res.status),
        res.status
      );
    }

    await appendAuditLog(verifiedSession, {
      action: 'auth',
      entityType: 'account',
      summary: `طلب تحديث البريد الإلكتروني لحساب الإدارة إلى ${cleanNewEmail}`,
    });
    return { ok: true, email: cleanNewEmail };
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<{ ok: boolean }> {
    const session = await refreshSessionIfNeeded();
    const check = validateNewPassword(newPassword);
    if (!check.valid) {
      throw new SupabaseAdminError(check.errors[0] || 'كلمة المرور غير قوية بما يكفي.', 400);
    }
    // Verify current password first
    await this.login(session.user.email, currentPassword, session.rememberMe);
    const verifiedSession = await refreshSessionIfNeeded();

    const { baseUrl } = getConfig();
    const res = await fetch(`${baseUrl}/auth/v1/user`, {
      method: 'PUT',
      headers: authHeaders(verifiedSession.accessToken, {
        'Content-Type': 'application/json',
      }),
      body: JSON.stringify({ password: newPassword }),
    });
    const data = (await res.json().catch(() => ({}))) as { msg?: string; error_description?: string };
    if (!res.ok) {
      throw new SupabaseAdminError(
        mapSupabaseAuthError(data.error_description || data.msg, res.status),
        res.status
      );
    }

    await appendAuditLog(verifiedSession, {
      action: 'auth',
      entityType: 'account',
      summary: 'تم تغيير كلمة مرور حساب الإدارة بنجاح',
    });
    return { ok: true };
  },

  async getCms(): Promise<{ cms: CmsSiteData }> {
    const session = await refreshSessionIfNeeded();
    const cms = await fetchCmsDirect(session.accessToken);
    return { cms };
  },

  async saveCms(
    patch: Partial<CmsSiteData>,
    summary: string,
    entityType: string,
    action: 'create' | 'update' | 'delete' = 'update'
  ): Promise<{ ok: boolean; cms: CmsSiteData }> {
    const session = await refreshSessionIfNeeded();
    const before = await fetchCmsDirect(session.accessToken);
    const next: CmsSiteData = {
      ...before,
      ...patch,
      version: (before.version || 1) + 1,
      updatedAt: new Date().toISOString(),
    };

    const { baseUrl } = getConfig();
    const res = await fetch(`${baseUrl}/rest/v1/cms_store`, {
      method: 'POST',
      headers: authHeaders(session.accessToken, {
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=representation',
      }),
      body: JSON.stringify({
        id: 'main',
        payload: next,
        updated_at: next.updatedAt,
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      throw new SupabaseAdminError(
        mapSupabaseAuthError(errBody, res.status),
        res.status
      );
    }

    await appendAuditLog(session, {
      action,
      entityType,
      summary,
      canRestore: true,
      snapshotBefore: before,
    });

    return { ok: true, cms: next };
  },

  async getReviews(): Promise<{ reviews: CmsReviewItem[] }> {
    const session = await refreshSessionIfNeeded();
    const reviews = await fetchAllReviewsAsAdmin(session.accessToken);
    return { reviews };
  },

  async createReview(payload: {
    client_name: string;
    project_type: string;
    rating: number;
    comment: string;
    avatarSrc?: string;
    is_approved: boolean;
  }): Promise<{ ok: boolean; review: CmsReviewItem; reviews: CmsReviewItem[] }> {
    const session = await refreshSessionIfNeeded();
    const { baseUrl } = getConfig();
    const res = await fetch(`${baseUrl}/rest/v1/reviews`, {
      method: 'POST',
      headers: authHeaders(session.accessToken, {
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      }),
      body: JSON.stringify({
        client_name: sanitizeText(payload.client_name, 80),
        project_type: sanitizeText(payload.project_type || 'ديكورات داخلية', 80),
        rating: Math.min(5, Math.max(1, Math.round(Number(payload.rating) || 5))),
        comment: sanitizeText(payload.comment, 1000, true),
        is_approved: payload.is_approved !== false,
      }),
    });

    if (!res.ok) {
      throw new SupabaseAdminError('تعذر إضافة التقييم في Supabase.', res.status);
    }
    const createdRows = (await res.json().catch(() => [])) as Array<Record<string, unknown>>;
    const row = createdRows[0] || {};
    const review: CmsReviewItem = {
      id: String(row.id || `sb-${Date.now()}`),
      client_name: String(row.client_name || payload.client_name),
      project_type: String(row.project_type || payload.project_type),
      rating: Number(row.rating || payload.rating),
      comment: String(row.comment || payload.comment),
      is_approved: row.is_approved !== false,
      created_at: String(row.created_at || new Date().toISOString()),
      order: 0,
      source: 'supabase',
    };

    await appendAuditLog(session, {
      action: 'create',
      entityType: 'review',
      entityId: review.id,
      summary: `إضافة تقييم عميل جديد: ${review.client_name}`,
    });

    const reviews = await fetchAllReviewsAsAdmin(session.accessToken);
    return { ok: true, review, reviews };
  },

  async updateReview(
    id: string,
    payload: Partial<{
      client_name: string;
      project_type: string;
      rating: number;
      comment: string;
      avatarSrc: string;
      is_approved: boolean;
    }>
  ): Promise<{ ok: boolean; reviews: CmsReviewItem[] }> {
    const session = await refreshSessionIfNeeded();
    const { baseUrl } = getConfig();
    const body: Record<string, unknown> = {};
    if (payload.client_name !== undefined) body.client_name = sanitizeText(payload.client_name, 80);
    if (payload.project_type !== undefined) body.project_type = sanitizeText(payload.project_type, 80);
    if (payload.rating !== undefined) {
      body.rating = Math.min(5, Math.max(1, Math.round(Number(payload.rating) || 5)));
    }
    if (payload.comment !== undefined) body.comment = sanitizeText(payload.comment, 1000, true);
    if (payload.is_approved !== undefined) body.is_approved = Boolean(payload.is_approved);

    const res = await fetch(
      `${baseUrl}/rest/v1/reviews?id=eq.${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        headers: authHeaders(session.accessToken, { 'Content-Type': 'application/json' }),
        body: JSON.stringify(body),
      }
    );
    if (!res.ok) {
      throw new SupabaseAdminError('تعذر تحديث التقييم في Supabase.', res.status);
    }

    await appendAuditLog(session, {
      action: 'update',
      entityType: 'review',
      entityId: id,
      summary: `تعديل تقييم عميل (${payload.client_name || id})`,
    });

    const reviews = await fetchAllReviewsAsAdmin(session.accessToken);
    return { ok: true, reviews };
  },

  async deleteReview(id: string): Promise<{ ok: boolean; reviews: CmsReviewItem[] }> {
    const session = await refreshSessionIfNeeded();
    const { baseUrl } = getConfig();
    const res = await fetch(
      `${baseUrl}/rest/v1/reviews?id=eq.${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        headers: authHeaders(session.accessToken),
      }
    );
    if (!res.ok) {
      throw new SupabaseAdminError('تعذر حذف التقييم من Supabase.', res.status);
    }

    await appendAuditLog(session, {
      action: 'delete',
      entityType: 'review',
      entityId: id,
      summary: `حذف تقييم عميل (${id})`,
    });

    const reviews = await fetchAllReviewsAsAdmin(session.accessToken);
    return { ok: true, reviews };
  },

  async reorderReviews(_orderedIds: string[]): Promise<{ ok: boolean; reviews: CmsReviewItem[] }> {
    const session = await refreshSessionIfNeeded();
    const reviews = await fetchAllReviewsAsAdmin(session.accessToken);
    return { ok: true, reviews };
  },

  async getMedia(): Promise<{ items: MediaLibraryItem[] }> {
    const session = await refreshSessionIfNeeded();
    const cms = await fetchCmsDirect(session.accessToken);
    const items = await fetchStorageMediaItems(session.accessToken, cms);
    return { items };
  },

  async uploadMediaFile(
    file: File,
    section = 'general',
    replaceUrl?: string
  ): Promise<{ ok: boolean; item: MediaLibraryItem; cms?: CmsSiteData }> {
    const session = await refreshSessionIfNeeded();

    if (!ALLOWED_IMAGE_MIMES.has(file.type)) {
      throw new SupabaseAdminError(
        'صيغة الملف غير مدعومة. الصيغ المسموحة: JPG, PNG, WEBP, SVG.',
        400
      );
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new SupabaseAdminError('حجم الصورة يتجاوز الحد الأقصى المسموح (10 ميجابايت).', 400);
    }

    if (file.type === 'image/svg+xml') {
      const svgText = await file.text();
      if (/<\s*script|on[a-z]+\s*=|javascript:/i.test(svgText)) {
        throw new SupabaseAdminError('ملف SVG يحتوي على محتوى غير آمن وتم رفضه.', 400);
      }
    }

    const { baseUrl } = getConfig();
    const objectName = sanitizeStorageFilename(file.name, section);
    const res = await fetch(
      `${baseUrl}/storage/v1/object/${STORAGE_BUCKET}/${encodeURIComponent(objectName)}`,
      {
        method: 'POST',
        headers: authHeaders(session.accessToken, {
          'Content-Type': file.type,
          'x-upsert': 'false',
        }),
        body: file,
      }
    );

    if (!res.ok) {
      throw new SupabaseAdminError(
        'تعذر رفع الصورة إلى Supabase Storage. تأكد من إنشاء Bucket باسم zawaya-media عبر ملف SQL.',
        res.status
      );
    }

    const publicUrl = `${baseUrl}/storage/v1/object/public/${STORAGE_BUCKET}/${encodeURIComponent(objectName)}`;
    const item: MediaLibraryItem = {
      id: `storage-${objectName}`,
      url: publicUrl,
      filename: objectName,
      section,
      mimeType: file.type,
      sizeBytes: file.size,
      uploadedAt: new Date().toISOString(),
      isBuiltin: false,
      inUse: false,
      usedBy: [],
    };

    let updatedCms: CmsSiteData | undefined;
    if (replaceUrl && replaceUrl.trim()) {
      const current = await fetchCmsDirect(session.accessToken);
      const replacedJson = JSON.stringify(current)
        .split(JSON.stringify(replaceUrl.trim()))
        .join(JSON.stringify(publicUrl));
      const parsed = JSON.parse(replacedJson) as CmsSiteData;
      const saved = await this.saveCms(
        parsed,
        `استبدال الصورة (${replaceUrl.split('/').pop()}) بصورة جديدة`,
        'media',
        'update'
      );
      updatedCms = saved.cms;
      item.inUse = true;
      item.usedBy = ['مستبدلة في الموقع'];
    } else {
      await appendAuditLog(session, {
        action: 'media',
        entityType: 'media',
        summary: `رفع صورة جديدة: ${objectName}`,
      });
    }

    return { ok: true, item, cms: updatedCms };
  },

  async deleteMedia(url: string): Promise<{ ok: boolean }> {
    const session = await refreshSessionIfNeeded();
    const prefix = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
    const idx = url.indexOf(prefix);
    if (idx === -1) {
      throw new SupabaseAdminError('لا يمكن حذف الصور الأساسية المدمجة داخل الموقع.', 400);
    }

    const cms = await fetchCmsDirect(session.accessToken);
    const usage = collectCmsImageUsage(cms);
    if ((usage.get(url) || []).length > 0) {
      throw new SupabaseAdminError('لا يمكن حذف الصورة لأنها مستخدمة حالياً داخل الموقع.', 400);
    }

    const objectName = decodeURIComponent(url.slice(idx + prefix.length));
    const { baseUrl } = getConfig();
    const res = await fetch(
      `${baseUrl}/storage/v1/object/${STORAGE_BUCKET}/${encodeURIComponent(objectName)}`,
      {
        method: 'DELETE',
        headers: authHeaders(session.accessToken),
      }
    );
    if (!res.ok) {
      throw new SupabaseAdminError('تعذر حذف الصورة من Supabase Storage.', res.status);
    }

    await appendAuditLog(session, {
      action: 'delete',
      entityType: 'media',
      summary: `حذف صورة غير مستخدمة: ${objectName}`,
    });
    return { ok: true };
  },

  async getAuditLogs(): Promise<{ logs: AuditLogEntry[] }> {
    const session = await refreshSessionIfNeeded();
    const { baseUrl } = getConfig();
    const res = await fetch(
      `${baseUrl}/rest/v1/cms_audit_log?select=id,timestamp,actor_email,action,entity_type,entity_id,summary,can_restore&order=timestamp.desc&limit=100`,
      {
        method: 'GET',
        headers: authHeaders(session.accessToken),
        cache: 'no-store',
      }
    );
    if (!res.ok) return { logs: [] };
    const rows = (await res.json().catch(() => [])) as Array<Record<string, unknown>>;
    return {
      logs: rows.map((r) => ({
        id: String(r.id || ''),
        timestamp: String(r.timestamp || new Date().toISOString()),
        actorEmail: String(r.actor_email || ''),
        action: (String(r.action || 'update') as AuditLogEntry['action']),
        entityType: String(r.entity_type || 'cms'),
        entityId: r.entity_id ? String(r.entity_id) : undefined,
        summary: String(r.summary || ''),
        canRestore: Boolean(r.can_restore),
      })),
    };
  },

  async restoreAudit(id: string): Promise<{ ok: boolean; cms: CmsSiteData }> {
    const session = await refreshSessionIfNeeded();
    const { baseUrl } = getConfig();
    const res = await fetch(
      `${baseUrl}/rest/v1/cms_audit_log?id=eq.${encodeURIComponent(id)}&select=snapshot_before,summary&limit=1`,
      {
        method: 'GET',
        headers: authHeaders(session.accessToken),
        cache: 'no-store',
      }
    );
    if (!res.ok) {
      throw new SupabaseAdminError('تعذر استعادة النسخة السابقة.', res.status);
    }
    const rows = (await res.json().catch(() => [])) as Array<{
      snapshot_before?: CmsSiteData | null;
      summary?: string;
    }>;
    const snap = rows?.[0]?.snapshot_before;
    if (!snap || typeof snap !== 'object') {
      throw new SupabaseAdminError('لا توجد نسخة احتياطية قابلة للاستعادة لهذا السجل.', 404);
    }

    const restored = await this.saveCms(
      snap,
      `استعادة الحالة السابقة قبل: ${rows[0].summary || id}`,
      'snapshot',
      'update'
    );
    return { ok: true, cms: restored.cms };
  },

  async getDashboard(): Promise<DashboardSummaryResponse> {
    const session = await refreshSessionIfNeeded();
    const cms = await fetchCmsDirect(session.accessToken);
    const [reviews, mediaList, auditRes] = await Promise.all([
      fetchAllReviewsAsAdmin(session.accessToken).catch(() => [] as CmsReviewItem[]),
      fetchStorageMediaItems(session.accessToken, cms),
      this.getAuditLogs(),
    ]);

    const approvedReviews = reviews.filter((r) => r.is_approved);
    const averageRating =
      approvedReviews.length > 0
        ? Math.round(
            (approvedReviews.reduce((acc, r) => acc + r.rating, 0) /
              approvedReviews.length) *
              10
          ) / 10
        : 0;

    return {
      kpis: {
        projectsCount: cms.projects.length,
        visibleProjectsCount: cms.projects.filter((p) => p.visible).length,
        servicesCount: cms.services.length,
        sectorsCount: cms.sectors.length,
        partnersCount: cms.partners.length,
        reviewsCount: reviews.length,
        approvedReviewsCount: approvedReviews.length,
        averageRating,
        testimonialsCount: cms.testimonials.length,
        galleryCount: cms.gallery.length,
        mediaCount: mediaList.length,
        uploadedMediaCount: mediaList.filter((m) => !m.isBuiltin).length,
      },
      recentEdits: auditRes.logs.slice(0, 12),
      recentProjects: cms.projects.slice(0, 5),
      updatedAt: cms.updatedAt,
    };
  },
};
