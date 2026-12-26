const CACHE_NAME = 'liuxu-static-site-v8';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css?v=6',
  './assets/logo-animated.gif',
  './assets/title.png',
  './assets/teacher-liuxu.png',
  './assets/teacher-cailing.jpg',
  './js/jieqi-data.js?v=5',
  './js/bazi-engine.js?v=5',
  './js/docx-template-data.js?v=4',
  './js/docx-export.js?v=5',
  './js/chart-image.js?v=5',
  './js/app.js?v=7'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.protocol !== 'http:' && reqUrl.protocol !== 'https:') return;
  if (reqUrl.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.ok && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME)
            .then((cache) => cache.put(event.request, clone))
            .catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(event.request).then((cached) => {
          if (cached) return cached;
          return caches.match(event.request, { ignoreSearch: true }).then((fallback) => {
            if (fallback) return fallback;
            if (event.request.mode === 'navigate') {
              return caches.match('./index.html');
            }
            return Response.error();
          });
        })
      )
  );
});
