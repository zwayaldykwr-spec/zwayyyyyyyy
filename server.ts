import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const COMPRESSIBLE_RE =
  /^(text\/|application\/javascript|application\/json|application\/xml|image\/svg\+xml)/i;

const CRITICAL_PRELOAD_LINK_HEADER = [
  '</assets/videos/hero/poster.avif>; rel=preload; as=image; type="image/avif"; fetchpriority=high',
  '</assets/logo/zawaya-logo.webp>; rel=preload; as=image; type="image/webp"; fetchpriority=high',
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
  if (req.method !== 'GET' && req.method !== 'HEAD') {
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
  app.use(smartCompressionMiddleware);

  // Send HTTP Link preload hints on document requests for instant first paint
  app.use((req, res, next) => {
    const accept = String(req.headers.accept || '');
    if (req.method === 'GET' && accept.includes('text/html')) {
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

  // Serve public media assets with aggressive immutable browser caching & byte-range streaming
  const publicAssetsDir = path.resolve(__dirname, 'public/assets');
  if (fs.existsSync(publicAssetsDir)) {
    app.use(
      '/assets',
      express.static(publicAssetsDir, {
        etag: true,
        lastModified: true,
        acceptRanges: true,
        maxAge: '365d',
        setHeaders(res, filePath) {
          if (/\.(mp4|avif|webp|jpg|jpeg|png|svg|woff2)$/i.test(filePath)) {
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
