/* مصاريفي — service worker */
const CACHE = 'masareefy-v108-8605e9f2';
const PREFIX = 'masareefy-';
function isOwnCache(k) { return k.startsWith(PREFIX) && k !== CACHE; }
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './extras.js',
  './extras2.js',
  './extras3.js',
  './extras4.js',
  './extras5.js',
  './extras6.js',
  './extras7.js',
  './extras8.js',
  './extras9.js',
  './extras10.js',
  './extras11.js',
  './extras12.js',
  './extras13.js',
  './extras14.js',
  './extras15.js',
  './extras16.js',
  './extras17.js',
  './extras18.js',
  './extras19.js',
  './extras20.js',
  './extras21.js',
  './extras22.js',
  './extras23.js',
  './extras24.js',
  './extras25.js',
  './extras26.js',
  './extras27.js',
  './extras28.js',
  './extras29.js',
  './extras30.js',
  './extras31.js',
  './extras32.js',
  './extras33.js',
  './extras34.js',
  './extras35.js',
  './extras36.js',
  './extras37.js',
  './extras38.js',
  './extras39.js',
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter(isOwnCache).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put('./index.html', copy)).catch(() => {});
        return res;
      }).catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      });
    })
  );
});
