import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { CmsSiteData, MediaLibraryItem } from '../src/types/cms.ts';
import {
  sanitizeText,
  slugifyId,
  validateUploadedImageBuffer,
} from '../src/utils/cmsValidation.ts';

interface StoredMediaMeta {
  id: string;
  url: string;
  filename: string;
  originalName: string;
  section: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
}

const IMAGE_EXT_TO_MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

function atomicWriteJson(filePath: string, data: unknown): void {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function collectMediaUsageMap(cms: CmsSiteData): Map<string, string[]> {
  const usage = new Map<string, string[]>();
  const mark = (url: string | undefined, label: string) => {
    if (!url) return;
    const clean = url.trim();
    if (!clean) return;
    const list = usage.get(clean) || [];
    if (!list.includes(label)) list.push(label);
    usage.set(clean, list);
  };

  mark(cms.settings.logoPrimarySrc, 'الشعار الرئيسي');
  mark(cms.settings.logoSecondarySrc, 'الشعار الثانوي');
  mark(cms.settings.faviconSrc, 'أيقونة المتصفح Favicon');
  mark(cms.hero.backgroundImage, 'خلفية القسم الرئيسي');
  mark(cms.beyondSection.imageSrc, 'قسم زوايا إبداع يتجدد');
  mark(cms.footer.backgroundImage, 'خلفية التذييل');

  for (const s of cms.services) {
    mark(s.imageSrc, `خدمة: ${s.title}`);
    mark(s.posterSrc, `غلاف خدمة: ${s.title}`);
  }
  for (const sec of cms.sectors) {
    mark(sec.thumbnail, `قطاع: ${sec.title}`);
  }
  for (const proj of cms.projects) {
    for (const img of proj.images) {
      mark(img.src, `مشروع: ${proj.title}`);
    }
  }
  for (const partner of cms.partners) {
    mark(partner.logoSrc, `شريك: ${partner.name}`);
  }
  for (const t of cms.testimonials) {
    mark(t.avatarSrc, `رأي عميل: ${t.clientName}`);
  }
  for (const g of cms.gallery) {
    mark(g.src, `معرض: ${g.title || g.category}`);
  }

  return usage;
}

export class MediaLibraryManager {
  private readonly publicAssetsDir: string;
  private readonly uploadsDir: string;
  private readonly metaPath: string;

  constructor(publicAssetsDir: string, dataDir: string) {
    this.publicAssetsDir = path.resolve(publicAssetsDir);
    this.uploadsDir = path.resolve(publicAssetsDir, 'uploads');
    this.metaPath = path.join(dataDir, 'media-meta.json');
    fs.mkdirSync(this.uploadsDir, { recursive: true });
  }

  public getUploadsDir(): string {
    return this.uploadsDir;
  }

  private readMeta(): StoredMediaMeta[] {
    try {
      if (!fs.existsSync(this.metaPath)) return [];
      const raw = fs.readFileSync(this.metaPath, 'utf8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as StoredMediaMeta[]) : [];
    } catch {
      return [];
    }
  }

  private writeMeta(list: StoredMediaMeta[]): void {
    atomicWriteJson(this.metaPath, list);
  }

  private scanBuiltinAssets(): MediaLibraryItem[] {
    const items: MediaLibraryItem[] = [];
    const allowedFolders = ['logo', 'sectors', 'aistudio', 'brand', 'videos'];

    const walk = (dir: string, relBase: string, sectionHint: string) => {
      if (!fs.existsSync(dir)) return;
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.name.startsWith('.')) continue;
        const full = path.join(dir, entry.name);
        const rel = `${relBase}/${entry.name}`;
        if (entry.isDirectory()) {
          if (entry.name === 'uploads' || entry.name === 'optimized') continue;
          walk(full, rel, sectionHint);
          continue;
        }
        const ext = path.extname(entry.name).toLowerCase();
        const mime = IMAGE_EXT_TO_MIME[ext];
        if (!mime) continue;
        try {
          const stat = fs.statSync(full);
          const url = `/assets/${rel}`;
          items.push({
            id: `builtin-${Buffer.from(url).toString('base64url').slice(0, 24)}`,
            url,
            filename: entry.name,
            section: sectionHint,
            mimeType: mime,
            sizeBytes: stat.size,
            uploadedAt: stat.mtime.toISOString(),
            isBuiltin: true,
            inUse: false,
            usedBy: [],
          });
        } catch {
          // skip unreadable file
        }
      }
    };

    for (const folder of allowedFolders) {
      const sectionMap: Record<string, string> = {
        logo: 'logos',
        sectors: 'sectors',
        aistudio: 'projects',
        brand: 'brand',
        videos: 'hero',
      };
      walk(path.join(this.publicAssetsDir, folder), folder, sectionMap[folder] || 'general');
    }

    return items;
  }

  public listMedia(cms: CmsSiteData): MediaLibraryItem[] {
    const usageMap = collectMediaUsageMap(cms);
    const metaList = this.readMeta();
    const metaByUrl = new Map(metaList.map((m) => [m.url, m]));

    const uploadedItems: MediaLibraryItem[] = [];
    if (fs.existsSync(this.uploadsDir)) {
      const files = fs.readdirSync(this.uploadsDir);
      for (const filename of files) {
        if (filename.startsWith('.')) continue;
        const ext = path.extname(filename).toLowerCase();
        const mime = IMAGE_EXT_TO_MIME[ext];
        if (!mime) continue;
        const fullPath = path.join(this.uploadsDir, filename);
        try {
          const stat = fs.statSync(fullPath);
          if (!stat.isFile()) continue;
          const url = `/assets/uploads/${filename}`;
          const meta = metaByUrl.get(url);
          const usedBy = usageMap.get(url) || [];
          uploadedItems.push({
            id: meta?.id || `upload-${filename}`,
            url,
            filename: meta?.originalName || filename,
            section: meta?.section || 'general',
            mimeType: meta?.mimeType || mime,
            sizeBytes: stat.size,
            uploadedAt: meta?.uploadedAt || stat.mtime.toISOString(),
            isBuiltin: false,
            inUse: usedBy.length > 0,
            usedBy,
          });
        } catch {
          // ignore
        }
      }
    }

    const builtinItems = this.scanBuiltinAssets().map((item) => {
      const usedBy = usageMap.get(item.url) || [];
      return {
        ...item,
        inUse: usedBy.length > 0,
        usedBy,
      };
    });

    uploadedItems.sort(
      (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );

    return [...uploadedItems, ...builtinItems];
  }

  public saveUploadedBase64(input: {
    filename: string;
    mimeType: string;
    dataBase64: string;
    section?: string;
  }): { ok: true; item: MediaLibraryItem } | { ok: false; error: string } {
    const rawBase64 = String(input.dataBase64 || '').replace(/^data:[^;]+;base64,/, '');
    if (!rawBase64) {
      return { ok: false, error: 'بيانات الصورة غير صالحة.' };
    }
    let buffer: Buffer;
    try {
      buffer = Buffer.from(rawBase64, 'base64');
    } catch {
      return { ok: false, error: 'تعذر قراءة محتوى الملف المرفوع.' };
    }

    const validation = validateUploadedImageBuffer(buffer, input.mimeType || '');
    if (!validation.ok) {
      return { ok: false, error: validation.error };
    }

    const sectionSlug = slugifyId(input.section || 'general', 'media');
    const safeFilename = `${sectionSlug}-${crypto.randomUUID()}${validation.ext}`;
    const targetPath = path.resolve(this.uploadsDir, safeFilename);
    if (!targetPath.startsWith(this.uploadsDir + path.sep)) {
      return { ok: false, error: 'مسار الملف غير مسموح.' };
    }

    fs.mkdirSync(this.uploadsDir, { recursive: true });
    const tmpPath = `${targetPath}.tmp`;
    fs.writeFileSync(tmpPath, buffer);
    fs.renameSync(tmpPath, targetPath);

    const url = `/assets/uploads/${safeFilename}`;
    const now = new Date().toISOString();
    const id = `upload-${crypto.randomUUID().slice(0, 12)}`;
    const originalName = sanitizeText(input.filename || safeFilename, 120) || safeFilename;

    const metaList = this.readMeta();
    metaList.unshift({
      id,
      url,
      filename: safeFilename,
      originalName,
      section: sectionSlug,
      mimeType: validation.mime,
      sizeBytes: buffer.length,
      uploadedAt: now,
    });
    this.writeMeta(metaList.slice(0, 1000));

    return {
      ok: true,
      item: {
        id,
        url,
        filename: originalName,
        section: sectionSlug,
        mimeType: validation.mime,
        sizeBytes: buffer.length,
        uploadedAt: now,
        isBuiltin: false,
        inUse: false,
        usedBy: [],
      },
    };
  }

  public deleteUploadedMedia(
    url: string,
    cms: CmsSiteData
  ): { ok: true } | { ok: false; error: string } {
    if (!url.startsWith('/assets/uploads/')) {
      return {
        ok: false,
        error: 'لا يمكن حذف ملفات الموقع الأساسية من القرص لحماية الموقع؛ يمكنك استبدالها في الإعدادات.',
      };
    }

    const usageMap = collectMediaUsageMap(cms);
    const usedBy = usageMap.get(url) || [];
    if (usedBy.length > 0) {
      return {
        ok: false,
        error: `لا يمكن حذف هذه الصورة لأنها مستخدمة حالياً في: ${usedBy.join('، ')}`,
      };
    }

    const filename = path.basename(url);
    const resolved = path.resolve(this.uploadsDir, filename);
    if (!resolved.startsWith(this.uploadsDir + path.sep)) {
      return { ok: false, error: 'مسار ملف غير صالح.' };
    }

    if (fs.existsSync(resolved)) {
      fs.unlinkSync(resolved);
    }

    const metaList = this.readMeta().filter((m) => m.url !== url);
    this.writeMeta(metaList);
    return { ok: true };
  }
}
