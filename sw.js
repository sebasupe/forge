// language: JavaScript, file: sw.js, target: Forge PWA service worker
// Estrategia v3: red primero con caída a caché (offline). Así cada apertura con internet
// recibe la última versión publicada al instante; sin conexión se sirve la copia en caché.
const VERSION = 'forge-v3';

// Rutas relativas a la ubicación del propio sw.js, así funciona en cualquier subcarpeta (GitHub Pages, Netlify…).
const SHELL = [
  './',
  './index.html',
  './version.json',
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
    caches.open(VERSION).then(cache =>
      // cache: 'reload' ignora la caché HTTP de 10 min de GitHub Pages y baja los archivos recién publicados.
      Promise.all(SHELL.map(u =>
        fetch(new Request(new URL(u, self.registration.scope).href, { cache: 'reload' }))
          .then(res => { if (res && res.ok) return cache.put(new URL(u, self.registration.scope).href, res); })
          .catch(() => null)
      ))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const hadOld = keys.some(k => k !== VERSION);
    await Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)));
    await self.clients.claim();
    if (hadOld) {
      // Migración desde una versión anterior (incluida la caché primero de forge-v1):
      // fuerza una carga fresca de cualquier ventana abierta para que tome el código nuevo.
      try {
        const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        wins.forEach(c => { try { c.navigate(c.url).catch(() => {}); } catch (e) { /* nada */ } });
      } catch (e) { /* nada */ }
    }
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

function fetchWithTimeout(req, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    fetch(req, { cache: 'no-cache' }).then(res => { clearTimeout(timer); resolve(res); },
      err => { clearTimeout(timer); reject(err); });
  });
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const scope = new URL(self.registration.scope);
  if (url.pathname.indexOf(scope.pathname) !== 0) return;

  const indexUrl = new URL('./index.html', self.registration.scope).href;
  const isNav = req.mode === 'navigate';
  const key = isNav ? indexUrl : url.origin + url.pathname;

  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const cached = await cache.match(key, { ignoreSearch: true });
    try {
      const res = await fetchWithTimeout(req, 4500);
      if (res && res.ok && res.type === 'basic') {
        cache.put(key, res.clone()).catch(() => {});
      }
      return res;
    } catch (e) {
      if (cached) return cached;
      if (isNav) {
        const idx = await cache.match(indexUrl);
        if (idx) return idx;
      }
      return new Response('', { status: 504, statusText: 'Sin conexión' });
    }
  })());
});
