// Dodo PWA Service Worker — offline support, stable CSS fallback & automatic cache refresh
const CACHE_NAME = 'dodo-turks-v60';
const CORE_ASSETS = [
  './',
  './index.html',
  './assets/app.css',
  './manifest.json',
  './favicon.svg',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          CORE_ASSETS.map((url) =>
            fetch(new Request(url, { cache: 'no-cache' }))
              .then((res) => {
                if (res && res.ok) return cache.put(url, res);
              })
              .catch(() => {})
          )
        )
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
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never intercept local TTS proxy or cross-origin API calls
  if (url.pathname.includes('/api/')) return;
  if (url.origin !== self.location.origin) return;

  const isCss = url.pathname.endsWith('.css');
  const isNav = req.mode === 'navigate';

  // Network-first with HTTP cache bypass for HTML & CSS so iOS PWA always gets matching latest build
  const fetchPromise =
    isNav || isCss
      ? fetch(new Request(req, { cache: 'no-cache' }))
      : fetch(req);

  event.respondWith(
    fetchPromise
      .then(async (networkRes) => {
        if (networkRes && networkRes.ok) {
          const copy = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          return networkRes;
        }
        // If an old hashed CSS filename returns 404 after a deploy, seamlessly serve stable ./assets/app.css!
        if (isCss) {
          const stableCss =
            (await caches.match('./assets/app.css')) ||
            (await fetch(new Request('./assets/app.css', { cache: 'no-cache' })).catch(() => null));
          if (stableCss && stableCss.ok) return stableCss;
        }
        const cached = await caches.match(req);
        return cached || networkRes;
      })
      .catch(async () => {
        const cached = await caches.match(req);
        if (cached) return cached;
        if (isCss) {
          const stableCss = await caches.match('./assets/app.css');
          if (stableCss) return stableCss;
        }
        if (isNav) {
          return caches.match('./index.html');
        }
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      })
  );
});
