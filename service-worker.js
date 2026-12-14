// The app registers this file as service-worker.js?v=<APP_VERSION>,
// so a new version number in index.html automatically creates a fresh cache.
const VERSION = new URL(self.location.href).searchParams.get('v') || '0';
const CACHE = 'khongchai-' + VERSION;
const ASSETS = ['./', './index.html', './kidfood.js', './manifest.json', './zxing-reader.js', './zxing_reader.wasm', './zxing-js.min.js',
  './apple-touch-icon.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(
    ASSETS.map(a => fetch(a, { cache: 'no-store' }).then(r => r.ok && c.put(a, r)).catch(() => {}))
  )));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

// Network-first, skipping the browser's HTTP cache: online = always the newest files from GitHub,
// offline (e.g. inside the store) = the saved copy.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // product-name lookups go straight to the network
  if (url.searchParams.has('check')) return;         // version checks must never be answered from cache
  e.respondWith(
    fetch(req, { cache: 'no-store' })
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
