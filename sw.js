/* روان‌یار — سرویس‌ورکر برای اجرای آفلاین */
const CACHE_NAME = 'ravanyar-v1';
const CORE_ASSETS = [
  './', './index.html', './manifest.json',
  './css/style.css',
  './js/storage.js', './js/data.js', './js/onboarding.js', './js/tests.js',
  './js/diary.js', './js/emdr.js', './js/relax.js', './js/app.js',
  './assets/icon.svg', './assets/icon-maskable.svg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then((c) => c.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});
