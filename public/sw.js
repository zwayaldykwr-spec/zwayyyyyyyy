const CACHE_NAME = 'zawaya-static-v7';

const IMMUTABLE_MEDIA_RE =
  /^\/assets\/(optimized\/|logo\/|videos\/[^/]+\/poster(?:-[a-z0-9-]+)?\.(avif|webp|jpg)$|[^/]+\.(js|css)$)/i;
const GOOGLE_FONTS_HOST_RE = /^fonts\.(googleapis|gstatic)\.com$/i;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        cache
          .addAll([
            '/assets/videos/hero/poster-luxury.webp',
            '/assets/logo/zawaya-gold.webp',
          ])
          .catch(() => undefined)
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  // Never intercept Range requests or MP4 videos so native HTTP 206 byte-range
  // streaming works at full speed on Chrome, Safari, and iOS iPhone.
  if (request.headers.has('range')) return;

  const url = new URL(request.url);
  if (/\.(mp4|webm)$/i.test(url.pathname)) return;

  // Never cache Admin Dashboard, API endpoints, SSE streams, or newly uploaded CMS media
  const isSameOrigin = url.origin === self.location.origin;
  if (
    isSameOrigin &&
    (url.pathname.startsWith('/api/') ||
      url.pathname.startsWith('/admin') ||
      url.pathname.startsWith('/assets/uploads/'))
  ) {
    return;
  }

  // Cache-First for immutable optimized images, video posters, logo, hashed JS/CSS, and Google Fonts
  const isCacheFirstAsset =
    (isSameOrigin && IMMUTABLE_MEDIA_RE.test(url.pathname)) ||
    GOOGLE_FONTS_HOST_RE.test(url.hostname);

  if (isCacheFirstAsset) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(request).then((cached) => {
          if (cached) return cached;
          return fetch(request).then((response) => {
            if (response && (response.status === 200 || response.type === 'opaque')) {
              cache.put(request, response.clone()).catch(() => undefined);
            }
            return response;
          });
        })
      )
    );
    return;
  }

  // Network-First with Cache Fallback for navigation HTML so updates always land while flaky networks stay fast
  if (isSameOrigin && request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(request, copy))
              .catch(() => undefined);
          }
          return response;
        })
        .catch(() => caches.match(request).then((r) => r || Response.error()))
    );
  }
});
