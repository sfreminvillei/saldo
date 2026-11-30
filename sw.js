const PREFIX = 'saldo-shell-';
const CACHE = 'saldo-shell-v35';
const ASSETS = [
  './', './index.html', './styles/app.css?v=17', './src/startup.js', './src/app.js?v=25',
  './src/domain/money.js', './src/domain/dates.js', './src/domain/ledger.js?v=12', './src/domain/budgets.js?v=8', './src/domain/reports.js?v=9', './src/domain/plans.js?v=2', './src/domain/distribution.js?v=1', './src/domain/search.js?v=2',
  './src/data/repository.js?v=13', './src/data/migrations.js?v=12', './src/data/backup.js?v=13', './src/data/csv-import.js?v=1', './src/data/file-backup.js', './src/data/drive.js?v=14', './src/data/drive-auth.js?v=14',
  './manifest.webmanifest', './icons/favicon.svg', './icons/icon-192.png', './icons/icon-512.png'
];
const urls = new Set(ASSETS.map(path => new URL(path, self.registration.scope).href));

self.addEventListener('install', event => {
  const freshRequests = ASSETS.map(path => new Request(new URL(path, self.registration.scope), { cache: 'reload' }));
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(freshRequests)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))),
    self.clients.claim()
  ]));
});
self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match('./index.html')));
  } else if (urls.has(url.href)) {
    event.respondWith(caches.match(request).then(cached => cached || fetch(request)));
  }
});
