/* ==========================================================================
   ARAHIN Offline-First Service Worker (PWA Shell & Mock Spatial Cache)
   Zero background tracking — caches static app shell (~240 KB) locally
   ========================================================================== */

const CACHE_NAME = 'arahin-pwa-v1.1';
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './icons.js',
  './spatial-map-3d.js',
  './ar-camera.js',
  './app.js',
  './manifest.webmanifest',
  './assets/arahin-app-icon.svg',
  './assets/fonts/PlusJakartaSans-VF.woff2',
  './assets/fonts/AtkinsonHyperlegibleMono-VF.woff2',
  './assets/fonts/HubotSansCondensed-Black.otf',
  './assets/fonts/HubotSansCondensed-ExtraBold.otf',
  './assets/fonts/HubotSans-Black.otf',
  './assets/fonts/HubotSans-Bold.otf'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
