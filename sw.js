const PREFIX = 'saldo-shell-';
const CACHE = 'saldo-shell-v45';
const ASSETS = [
  './', './index.html', './styles/app.css?v=21', './styles/brand.css?v=4', './styles/theme.css?v=3', './src/startup.js?v=1', './src/app.js?v=30',
  './src/ui/appearance.js?v=1', './src/domain/money.js', './src/domain/dates.js', './src/domain/ledger.js?v=13', './src/domain/budgets.js?v=8', './src/domain/reports.js?v=9', './src/domain/plans.js?v=2', './src/domain/distribution.js?v=1', './src/domain/search.js?v=2',
  './src/data/repository.js?v=14', './src/data/migrations.js?v=13', './src/data/backup.js?v=14', './src/data/csv-import.js?v=1', './src/data/file-backup.js', './src/data/drive.js?v=15', './src/data/drive-auth.js?v=15',
  './manifest.webmanifest?v=1',
  './assets/saldo/marca/logo-vertical-ec.svg?v=3', './assets/saldo/marca/logo-vertical-hc.svg?v=3', './assets/saldo/marca/logo-vertical-ed.svg?v=3', './assets/saldo/marca/logo-vertical-hd.svg?v=3',
  './assets/saldo/aldo/ec/original.svg?v=1', './assets/saldo/aldo/hc/original.svg?v=1', './assets/saldo/aldo/ed/original.svg?v=1', './assets/saldo/aldo/hd/original.svg?v=1',
  './assets/saldo/marca/favicon.svg?v=1', './assets/saldo/marca/icon-192.png?v=1', './assets/saldo/marca/icon-512.png?v=1', './assets/saldo/marca/icon-maskable-512.png?v=1',
  './assets/saldo/fuentes/bodoni-moda.woff2?v=1', './assets/saldo/fuentes/dm-sans.woff2?v=1', './assets/saldo/fuentes/colon-noto-sans.woff2?v=1'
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
