const CACHE_NAME = 'aq-maintain-static-v1';
const STATIC_ASSET_PATTERNS = [
  '/build/',
  '.css',
  '.js',
  '.png',
  '.svg',
  '.ico',
  '.webp',
  '.woff',
  '.woff2',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll([
        '/',
        '/manifest.webmanifest',
        '/favicon.ico',
        '/apple-touch-icon.png',
        '/pwa-192.png',
        '/pwa-512.png',
      ]),
    ),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      ),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') {
    return;
  }

  const url = new URL(event.request.url);

  // Only cache same-origin static assets
  const isSameOrigin = url.origin === self.location.origin;
  const isStaticAsset = STATIC_ASSET_PATTERNS.some((pattern) =>
    url.pathname.includes(pattern),
  );

  if (!isSameOrigin || !isStaticAsset) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetchPromise = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, response.clone()));
          }
          return response;
        })
        .catch(() => cached);

      return cached || fetchPromise;
    }),
  );
});
