/* SkillSwap service worker: zorgt dat de app installeerbaar is en offline werkt. */
const CACHE = 'skillswap-v2';
const FILES = [
  './', './index.html', './css/style.css', './js/data.js', './js/icons.js', './js/app.js',
  './manifest.webmanifest', './assets/icon-192.png', './assets/icon-512.png', './assets/icon-180.png',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Eerst netwerk (zodat updates meteen binnenkomen), anders uit de cache.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html')))
  );
});
