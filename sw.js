const PREFIX = 'saldo-shell-';
const CACHE = 'saldo-shell-v30';
const ASSETS = [
  './', './index.html', './styles/app.css?v=14', './src/startup.js', './src/app.js?v=21',
  './src/domain/money.js', './src/domain/dates.js', './src/domain/ledger.js?v=11', './src/domain/budgets.js?v=8', './src/domain/reports.js?v=8', './src/domain/plans.js?v=2', './src/domain/distribution.js?v=1', './src/domain/search.js?v=2',
  './src/data/repository.js?v=12', './src/data/migrations.js?v=11', './src/data/backup.js?v=12', './src/data/csv-import.js?v=1', './src/data/file-backup.js', './src/data/drive.js?v=13', './src/data/drive-auth.js?v=13',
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
