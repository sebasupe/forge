// language: JavaScript, file: sw.js, target: Forge PWA service worker (cache-first + revalidación en segundo plano)
const VERSION = 'forge-v2';

// Rutas relativas a la ubicación del propio sw.js, así funciona en cualquier subcarpeta (GitHub Pages, Netlify…).
const SHELL = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './js/exercises.js',
  './js/charts.js',
  './js/hevy.js',
  './js/app.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-64.png',
  './icons/favicon.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(VERSION)
      .then(cache => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const scope = new URL(self.registration.scope);
  if (url.pathname.indexOf(scope.pathname) !== 0) return;

  const indexUrl = new URL('./index.html', self.registration.scope).href;
  const isNav = req.mode === 'navigate';
  const key = isNav ? indexUrl : req.url;

  event.respondWith(
    caches.open(VERSION).then(cache =>
      cache.match(key, { ignoreSearch: true }).then(cached => {
        const network = fetch(req).then(res => {
          if (res && res.ok && res.type === 'basic') {
            cache.put(key, res.clone()).catch(() => {});
          }
          return res;
        }).catch(() => null);

        if (cached) {
          event.waitUntil(network);
          return cached;
        }
        return network.then(res => {
          if (res) return res;
          if (isNav) return cache.match(indexUrl);
          return new Response('', { status: 504, statusText: 'Sin conexión' });
        });
      })
    )
  );
});
