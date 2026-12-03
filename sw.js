// Offline cache for the MedRAM games hub, عين الفراغ and خلف المرآة. Bump VERSION when shipping changes.
const VERSION = 'void-v7';
const SHELL = ['/', '/index.html', '/manifest.webmanifest', '/favicon.svg', '/void/', '/void/manifest.webmanifest',
  '/icons/icon-192.png', '/icons/icon-512.png', '/icons/maskable-512.png', '/icons/apple-touch-icon.png',
  '/mirror/', '/mirror/logic.js', '/mirror/levels.js', '/mirror/manifest.webmanifest', '/mirror/icon.svg',
  '/mirror/icon-192.png', '/mirror/icon-512.png', '/mirror/apple-touch-icon.png',
  '/echo/', '/echo/logic.js', '/echo/levels.js', '/echo/manifest.webmanifest', '/echo/icon.svg',
  '/echo/icon-192.png', '/echo/icon-512.png', '/echo/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  // Pages: network first so updates arrive, cache as offline fallback.
  if (req.mode === 'navigate') {
    const page = ['/mirror', '/void', '/echo'].find(p => url.pathname.startsWith(p));
    const pageKey = page ? page + '/' : '/';
    e.respondWith(fetch(req).then(r => {
      const copy = r.clone(); caches.open(VERSION).then(c => c.put(pageKey, copy)); return r;
    }).catch(() => caches.match(pageKey)));
    return;
  }
  // Assets: cache first, refresh in background.
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return r;
    }).catch(() => hit);
    return hit || net;
  }));
});
