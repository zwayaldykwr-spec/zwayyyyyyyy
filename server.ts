import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import {
  mergeAndDeduplicateReviews,
  normalizeReviewRecord,
  validateReviewInput,
  type ReviewRecord,
} from './src/utils/reviews.ts';
import { AdminAuthManager } from './server/auth.ts';
import { CmsStore } from './server/cmsStore.ts';
import { MediaLibraryManager } from './server/mediaUpload.ts';
import { registerAdminAndCmsRoutes } from './server/adminRoutes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const COMPRESSIBLE_RE =
  /^(text\/|application\/javascript|application\/json|application\/xml|image\/svg\+xml)/i;

const CRITICAL_PRELOAD_LINK_HEADER = [
  '</assets/videos/hero/poster-luxury.webp>; rel=preload; as=image; type="image/webp"; fetchpriority=high',
  '</assets/logo/zawaya-gold.webp>; rel=preload; as=image; type="image/webp"; fetchpriority=high',
].join(', ');

interface CachedCompressedResponse {
  body: Buffer;
  contentType: string;
  encoding: 'br' | 'gzip';
}

const COMPRESSION_CACHE_LIMIT = 128;
const compressedResponseCache = new Map<string, CachedCompressedResponse>();

function setCompressionCache(key: string, value: CachedCompressedResponse) {
  if (compressedResponseCache.size >= COMPRESSION_CACHE_LIMIT) {
    const oldestKey = compressedResponseCache.keys().next().value;
    if (oldestKey !== undefined) {
      compressedResponseCache.delete(oldestKey);
    }
  }
  compressedResponseCache.set(key, value);
}

/**
 * Native Brotli/Gzip response compression with production LRU memory cache for
 * text, JS, CSS, JSON, and SVG. Leaves binary media (MP4, AVIF, WebP, JPG, PNG)
 * untouched so HTTP 206 byte-range streaming of full-1080p videos remains instant.
 */
function smartCompressionMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (
    (req.method !== 'GET' && req.method !== 'HEAD') ||
    req.path === '/api/cms/events' ||
    req.path.startsWith('/api/admin/')
  ) {
    next();
    return;
  }

  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  const useBr = /\bbr\b/i.test(acceptEncoding);
  const useGzip = !useBr && /\bgzip\b/i.test(acceptEncoding);

  if (!useBr && !useGzip) {
    next();
    return;
  }

  const encodingName: 'br' | 'gzip' = useBr ? 'br' : 'gzip';
  const cacheKey = isProduction ? `${encodingName}:${req.originalUrl}` : '';

  if (cacheKey) {
    const cached = compressedResponseCache.get(cacheKey);
    if (cached) {
      res.setHeader('Content-Type', cached.contentType);
      res.setHeader('Content-Encoding', cached.encoding);
      res.setHeader('Vary', 'Accept-Encoding');
      res.setHeader('Content-Length', cached.body.length);
      if (req.method === 'HEAD') {
        res.end();
      } else {
        res.end(cached.body);
      }
      return;
    }
  }

  const originalWrite = res.write.bind(res);
  const originalEnd = res.end.bind(res);
  const chunks: Buffer[] = [];
  let shouldCompress: boolean | null = null;

  const evaluateCompressibility = () => {
    if (shouldCompress !== null) return shouldCompress;
    const contentType = String(res.getHeader('Content-Type') || '');
    const alreadyEncoded = Boolean(res.getHeader('Content-Encoding'));
    shouldCompress =
      !alreadyEncoded &&
      res.statusCode === 200 &&
      COMPRESSIBLE_RE.test(contentType);
    return shouldCompress;
  };

  res.write = ((
    chunk: unknown,
    encoding?: BufferEncoding,
    cb?: (err?: Error | null) => void
  ) => {
    if (evaluateCompressibility()) {
      if (chunk) {
        chunks.push(
          Buffer.isBuffer(chunk)
            ? chunk
            : Buffer.from(
                String(chunk),
                typeof encoding === 'string' ? encoding : 'utf8'
              )
        );
      }
      if (typeof cb === 'function') cb();
      return true;
    }
    return originalWrite(chunk as never, encoding as never, cb as never);
  }) as Response['write'];

  res.end = ((chunk?: unknown, encoding?: BufferEncoding, cb?: () => void) => {
    if (evaluateCompressibility()) {
      if (chunk && typeof chunk !== 'function') {
        chunks.push(
          Buffer.isBuffer(chunk)
            ? chunk
            : Buffer.from(
                String(chunk),
                typeof encoding === 'string' ? encoding : 'utf8'
              )
        );
      }
      const raw = Buffer.concat(chunks);
      if (raw.length < 1024) {
        res.removeHeader('Content-Encoding');
        res.setHeader('Content-Length', raw.length);
        return originalEnd(
          raw,
          typeof chunk === 'function' ? (chunk as () => void) : cb
        );
      }

      const compressed = useBr
        ? zlib.brotliCompressSync(raw, {
            params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 },
          })
        : zlib.gzipSync(raw, { level: 6 });

      const contentType = String(res.getHeader('Content-Type') || '');
      if (cacheKey && contentType && !req.originalUrl.startsWith('/api/')) {
        setCompressionCache(cacheKey, {
          body: compressed,
          contentType,
          encoding: encodingName,
        });
      }

      res.setHeader('Content-Encoding', encodingName);
      res.setHeader('Vary', 'Accept-Encoding');
      res.setHeader('Content-Length', compressed.length);
      return originalEnd(
        compressed,
        typeof chunk === 'function' ? (chunk as () => void) : cb
      );
    }
    return originalEnd(chunk as never, encoding as never, cb as never);
  }) as Response['end'];

  next();
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(smartCompressionMiddleware);

  // Send HTTP Link preload hints on document requests for instant first paint
  app.use((req, res, next) => {
    const accept = String(req.headers.accept || '');
    if (req.method === 'GET' && accept.includes('text/html') && !req.path.startsWith('/admin')) {
      res.setHeader('Link', CRITICAL_PRELOAD_LINK_HEADER);
    }
    next();
  });

  // Always serve Service Worker fresh with no-cache
  const swPath = path.resolve(__dirname, 'public/sw.js');
  app.get('/sw.js', (_req, res, next) => {
    if (!fs.existsSync(swPath)) {
      next();
      return;
    }
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.sendFile(swPath);
  });

  // Serve Google Search Console verification file directly before SPA fallback
  const googleVerificationPath = path.resolve(
    __dirname,
    'public/google88ce757c5d47e46c.html'
  );
  app.get('/google88ce757c5d47e46c.html', (_req, res, next) => {
    if (!fs.existsSync(googleVerificationPath)) {
      next();
      return;
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(googleVerificationPath);
  });

  // Serve CMS uploaded media dynamically (never immutable so replacements reflect cleanly)
  const publicAssetsDir = path.resolve(__dirname, 'public/assets');
  const uploadsDir = path.resolve(publicAssetsDir, 'uploads');
  fs.mkdirSync(uploadsDir, { recursive: true });
  app.use(
    '/assets/uploads',
    express.static(uploadsDir, {
      etag: true,
      lastModified: true,
      maxAge: '1h',
      setHeaders(res) {
        res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );

  // Serve public media assets with aggressive immutable browser caching & byte-range streaming
  if (fs.existsSync(publicAssetsDir)) {
    app.use(
      '/assets',
      express.static(publicAssetsDir, {
        etag: true,
        lastModified: true,
        acceptRanges: true,
        maxAge: '365d',
        setHeaders(res, filePath) {
          if (/\.(mp4|webm|avif|webp|jpg|jpeg|png|svg|woff2)$/i.test(filePath)) {
            res.setHeader(
              'Cache-Control',
              'public, max-age=31536000, immutable'
            );
          }
        },
      })
    );
  }

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      assistantMode: 'local',
    });
  });

  // ---------------------------------------------------------------------------
  // Customer Reviews API: Supabase `public.reviews` + atomic local JSON backup
  // ---------------------------------------------------------------------------
  const rawSupabaseUrl = (
    process.env.SUPABASE_URL || 'https://ypdxicqaddjhawqtovbz.supabase.co'
  ).trim();
  const supabaseKey = (
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    'sb_publishable_if6WNSjwTH_99d9g57Fxrg_pfsqdHJk'
  ).trim();

  function getValidatedSupabaseBaseUrl(candidate: string): string | null {
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol !== 'https:') return null;
      if (!parsed.hostname.endsWith('.supabase.co')) return null;
      return parsed.origin;
    } catch {
      return null;
    }
  }

  const supabaseBaseUrl = getValidatedSupabaseBaseUrl(rawSupabaseUrl);
  const reviewsBackupPath = path.resolve(__dirname, 'data/reviews-backup.json');
  const maxBackupReviews = 500;
  const supabaseTimeoutMs = 5500;

  function readServerBackupReviews(): ReviewRecord[] {
    try {
      if (!fs.existsSync(reviewsBackupPath)) return [];
      const raw = fs.readFileSync(reviewsBackupPath, 'utf8');
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return mergeAndDeduplicateReviews(
        parsed
          .map((item) => normalizeReviewRecord(item))
          .filter((item): item is ReviewRecord => item !== null)
      );
    } catch {
      return [];
    }
  }

  function writeServerBackupReviews(reviews: ReadonlyArray<ReviewRecord>): void {
    try {
      const dir = path.dirname(reviewsBackupPath);
      fs.mkdirSync(dir, { recursive: true });
      const normalized = mergeAndDeduplicateReviews(reviews).slice(0, maxBackupReviews);
      const tmpPath = `${reviewsBackupPath}.${process.pid}.${Date.now()}.tmp`;
      fs.writeFileSync(tmpPath, `${JSON.stringify(normalized, null, 2)}\n`, 'utf8');
      fs.renameSync(tmpPath, reviewsBackupPath);
    } catch (err) {
      console.error('Failed to persist reviews backup:', err);
    }
  }

  // Sliding-window rate limiter for POST /api/reviews (10 submissions / 10 min per IP)
  const RATE_WINDOW_MS = 10 * 60 * 1000;
  const RATE_MAX_REQUESTS = 10;
  const rateBuckets = new Map<string, number[]>();

  function isRateLimited(ipKey: string): boolean {
    const now = Date.now();
    const recent = (rateBuckets.get(ipKey) || []).filter(
      (ts) => now - ts < RATE_WINDOW_MS
    );
    if (recent.length >= RATE_MAX_REQUESTS) {
      rateBuckets.set(ipKey, recent);
      return true;
    }
    recent.push(now);
    rateBuckets.set(ipKey, recent);

    if (rateBuckets.size > 2000) {
      for (const [k, list] of rateBuckets.entries()) {
        if (list.every((ts) => now - ts >= RATE_WINDOW_MS)) {
          rateBuckets.delete(k);
        }
      }
    }
    return false;
  }

  async function fetchSupabaseReviews(): Promise<{
    ok: boolean;
    reviews: ReviewRecord[];
  }> {
    if (!supabaseBaseUrl || !supabaseKey) {
      return { ok: false, reviews: [] };
    }
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), supabaseTimeoutMs);
    try {
      const endpoint = `${supabaseBaseUrl}/rest/v1/reviews?select=id,client_name,project_type,rating,comment,is_approved,created_at&is_approved=eq.true&order=created_at.desc&limit=200`;
      const response = await fetch(endpoint, {
        method: 'GET',
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          Accept: 'application/json',
        },
        signal: controller.signal,
      });
      if (!response.ok) {
        return { ok: false, reviews: [] };
      }
      const data: unknown = await response.json();
      if (!Array.isArray(data)) {
        return { ok: false, reviews: [] };
      }
      const normalized = data
        .map((item) => normalizeReviewRecord(item))
        .filter((item): item is ReviewRecord => item !== null);
      return { ok: true, reviews: normalized };
    } catch {
      return { ok: false, reviews: [] };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  async function insertSupabaseReview(payload: {
    client_name: string;
    project_type: string;
    rating: number;
    comment: string;
  }): Promise<ReviewRecord | null> {
    if (!supabaseBaseUrl || !supabaseKey) {
      return null;
    }
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), supabaseTimeoutMs);
    try {
      const endpoint = `${supabaseBaseUrl}/rest/v1/reviews`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Prefer: 'return=representation',
        },
        body: JSON.stringify({
          client_name: payload.client_name,
          project_type: payload.project_type,
          rating: payload.rating,
          comment: payload.comment,
          is_approved: true,
        }),
        signal: controller.signal,
      });
      if (!response.ok) {
        return null;
      }
      const created: unknown = await response.json();
      const firstRow = Array.isArray(created) ? created[0] : created;
      return normalizeReviewRecord(firstRow);
    } catch {
      return null;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  const dataDir = path.resolve(__dirname, 'data');
  const adminAuth = new AdminAuthManager(dataDir);
  const cmsStore = new CmsStore(dataDir, {
    supabaseBaseUrl,
    supabaseServiceKey: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),
  });
  const mediaLibrary = new MediaLibraryManager(publicAssetsDir, dataDir);

  async function getBaseReviews(): Promise<ReviewRecord[]> {
    const localBackup = readServerBackupReviews();
    const remote = await fetchSupabaseReviews();
    if (remote.ok) {
      const unsyncedLocalOnly = localBackup.filter((item) =>
        item.id.startsWith('local-')
      );
      const synced = mergeAndDeduplicateReviews(remote.reviews, unsyncedLocalOnly);
      writeServerBackupReviews(synced);
      return synced;
    }
    return localBackup;
  }

  registerAdminAndCmsRoutes({
    app,
    auth: adminAuth,
    store: cmsStore,
    media: mediaLibrary,
    getBaseReviews,
  });

  app.get('/api/reviews', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const base = await getBaseReviews();
    const moderated = cmsStore.mergeReviewsForPublic(base);
    res.json({
      reviews: moderated,
      source: 'cms-synced',
    });
  });

  app.post('/api/reviews', express.json({ limit: '16kb' }), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');

    const ipKey = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(ipKey)) {
      res.status(429).json({
        error: 'تم تجاوز الحد المسموح لإرسال التقييمات مؤقتاً. يرجى المحاولة بعد قليل.',
      });
      return;
    }

    const validation = validateReviewInput(req.body);
    if (!validation.valid || !validation.sanitized) {
      res.status(400).json({
        error: 'يرجى التحقق من الحقول المطلوبة.',
        fields: validation.errors,
      });
      return;
    }

    const sanitized = validation.sanitized;
    const remoteCreated = await insertSupabaseReview(sanitized);
    const savedRecord: ReviewRecord = remoteCreated || {
      id: `local-${crypto.randomUUID()}`,
      client_name: sanitized.client_name,
      project_type: sanitized.project_type,
      rating: sanitized.rating,
      comment: sanitized.comment,
      is_approved: true,
      created_at: new Date().toISOString(),
    };

    const existingBackup = readServerBackupReviews();
    const updatedBackup = mergeAndDeduplicateReviews([savedRecord], existingBackup);
    writeServerBackupReviews(updatedBackup);
    cmsStore.broadcastUpdate('reviews', { updatedAt: new Date().toISOString() });

    const moderated = cmsStore.mergeReviewsForPublic(updatedBackup);
    res.status(201).json({
      review: savedRecord,
      syncedToDb: Boolean(remoteCreated),
      reviews: moderated,
    });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        etag: true,
        lastModified: true,
        acceptRanges: true,
        setHeaders(res, filePath) {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader(
              'Cache-Control',
              'public, max-age=31536000, immutable'
            );
          } else if (filePath.endsWith('.html')) {
            res.setHeader(
              'Cache-Control',
              'public, max-age=0, must-revalidate'
            );
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ZAWAYA server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start ZAWAYA server:', err);
  process.exit(1);
});
