const PREFIX = 'saldo-shell-';
const CACHE = 'saldo-shell-v64';
const ASSETS = [
  './', './index.html', './styles/app.css?v=34', './styles/brand.css?v=4', './styles/theme.css?v=6', './src/startup.js?v=1', './src/app.js?v=49', './src/ui/aldo.js?v=1', './src/ui/compass.js?v=5', './src/ui/onboarding.js?v=1', './src/domain/compass.js?v=1',
  './src/ui/appearance.js?v=1', './src/domain/money.js?v=1', './src/domain/dates.js', './src/domain/ledger.js?v=16', './src/domain/budgets.js?v=9', './src/domain/reports.js?v=10', './src/domain/plans.js?v=3', './src/domain/distribution.js?v=2', './src/domain/search.js?v=2',
  './src/data/repository.js?v=19', './src/data/migrations.js?v=16', './src/data/backup.js?v=18', './src/data/csv-import.js?v=2', './src/data/file-backup.js?v=1', './src/data/drive.js?v=20', './src/data/drive-auth.js?v=20',
  './manifest.webmanifest?v=1',
  './assets/saldo/ilustraciones/ahorro-fondos.webp?v=1',
  './assets/saldo/ilustraciones/ahorro-fondos-480.webp?v=1',
  './assets/saldo/ilustraciones/brujula-financiera.webp?v=1',
  './assets/saldo/ilustraciones/brujula-financiera-480.webp?v=1',
  './assets/saldo/ilustraciones/gastos-control.webp?v=1',
  './assets/saldo/ilustraciones/gastos-control-480.webp?v=1',
  './assets/saldo/ilustraciones/metas-planes.webp?v=1',
  './assets/saldo/ilustraciones/metas-planes-480.webp?v=1',
  './assets/saldo/ilustraciones/expansion/apariencia-480.webp?v=1',
  './assets/saldo/ilustraciones/expansion/apariencia-960.webp?v=1',
  './assets/saldo/ilustraciones/expansion/apariencia.webp?v=1',
  './assets/saldo/ilustraciones/expansion/categorias-480.webp?v=1',
  './assets/saldo/ilustraciones/expansion/categorias-960.webp?v=1',
  './assets/saldo/ilustraciones/expansion/categorias.webp?v=1',
  './assets/saldo/ilustraciones/expansion/cuentas-reales-480.webp?v=1',
  './assets/saldo/ilustraciones/expansion/cuentas-reales-960.webp?v=1',
  './assets/saldo/ilustraciones/expansion/cuentas-reales.webp?v=1',
  './assets/saldo/ilustraciones/expansion/distribucion-ingresos-480.webp?v=1',
  './assets/saldo/ilustraciones/expansion/distribucion-ingresos-960.webp?v=1',
  './assets/saldo/ilustraciones/expansion/distribucion-ingresos.webp?v=1',
  './assets/saldo/ilustraciones/expansion/guardado-local-480.webp?v=1',
  './assets/saldo/ilustraciones/expansion/guardado-local-960.webp?v=1',
  './assets/saldo/ilustraciones/expansion/guardado-local.webp?v=1',
  './assets/saldo/ilustraciones/expansion/planificacion-480.webp?v=1',
  './assets/saldo/ilustraciones/expansion/planificacion-960.webp?v=1',
  './assets/saldo/ilustraciones/expansion/planificacion.webp?v=1',
  './assets/saldo/ilustraciones/expansion/primeros-pasos-480.webp?v=1',
  './assets/saldo/ilustraciones/expansion/primeros-pasos-960.webp?v=1',
  './assets/saldo/ilustraciones/expansion/primeros-pasos.webp?v=1',
  './assets/saldo/ilustraciones/expansion/privacidad-visual-480.webp?v=1',
  './assets/saldo/ilustraciones/expansion/privacidad-visual-960.webp?v=1',
  './assets/saldo/ilustraciones/expansion/privacidad-visual.webp?v=1',
  './assets/saldo/ilustraciones/expansion/respaldo-recuperacion-480.webp?v=1',
  './assets/saldo/ilustraciones/expansion/respaldo-recuperacion-960.webp?v=1',
  './assets/saldo/ilustraciones/expansion/respaldo-recuperacion.webp?v=1',
  './assets/saldo/marca/logo-vertical-ec.svg?v=3', './assets/saldo/marca/logo-vertical-hc.svg?v=3', './assets/saldo/marca/logo-vertical-ed.svg?v=3', './assets/saldo/marca/logo-vertical-hd.svg?v=3',
  './assets/saldo/iconos/ec/alimentacion.svg?v=1', './assets/saldo/iconos/ec/ahorro.svg?v=1', './assets/saldo/iconos/ec/brujula.svg?v=1', './assets/saldo/iconos/ec/fondos.svg?v=1', './assets/saldo/iconos/ec/gasto.svg?v=1',
  './assets/saldo/iconos/ec/hogar.svg?v=1', './assets/saldo/iconos/ec/ingreso.svg?v=1', './assets/saldo/iconos/ec/inicio.svg?v=1', './assets/saldo/iconos/ec/mas.svg?v=1', './assets/saldo/iconos/ec/movimientos.svg?v=1',
  './assets/saldo/iconos/ec/planes.svg?v=1', './assets/saldo/iconos/ec/registrar.svg?v=1', './assets/saldo/iconos/ec/respaldo.svg?v=1', './assets/saldo/iconos/ec/transporte.svg?v=1', './assets/saldo/iconos/ec/viajes.svg?v=1',
  './assets/saldo/iconos/hc/alimentacion.svg?v=1', './assets/saldo/iconos/hc/ahorro.svg?v=1', './assets/saldo/iconos/hc/brujula.svg?v=1', './assets/saldo/iconos/hc/fondos.svg?v=1', './assets/saldo/iconos/hc/gasto.svg?v=1',
  './assets/saldo/iconos/hc/hogar.svg?v=1', './assets/saldo/iconos/hc/ingreso.svg?v=1', './assets/saldo/iconos/hc/inicio.svg?v=1', './assets/saldo/iconos/hc/mas.svg?v=1', './assets/saldo/iconos/hc/movimientos.svg?v=1',
  './assets/saldo/iconos/hc/planes.svg?v=1', './assets/saldo/iconos/hc/registrar.svg?v=1', './assets/saldo/iconos/hc/respaldo.svg?v=1', './assets/saldo/iconos/hc/transporte.svg?v=1', './assets/saldo/iconos/hc/viajes.svg?v=1',
  './assets/saldo/iconos/ed/alimentacion.svg?v=1', './assets/saldo/iconos/ed/ahorro.svg?v=1', './assets/saldo/iconos/ed/brujula.svg?v=1', './assets/saldo/iconos/ed/fondos.svg?v=1', './assets/saldo/iconos/ed/gasto.svg?v=1',
  './assets/saldo/iconos/ed/hogar.svg?v=1', './assets/saldo/iconos/ed/ingreso.svg?v=1', './assets/saldo/iconos/ed/inicio.svg?v=1', './assets/saldo/iconos/ed/mas.svg?v=1', './assets/saldo/iconos/ed/movimientos.svg?v=1',
  './assets/saldo/iconos/ed/planes.svg?v=1', './assets/saldo/iconos/ed/registrar.svg?v=1', './assets/saldo/iconos/ed/respaldo.svg?v=1', './assets/saldo/iconos/ed/transporte.svg?v=1', './assets/saldo/iconos/ed/viajes.svg?v=1',
  './assets/saldo/iconos/hd/alimentacion.svg?v=1', './assets/saldo/iconos/hd/ahorro.svg?v=1', './assets/saldo/iconos/hd/brujula.svg?v=1', './assets/saldo/iconos/hd/fondos.svg?v=1', './assets/saldo/iconos/hd/gasto.svg?v=1',
  './assets/saldo/iconos/hd/hogar.svg?v=1', './assets/saldo/iconos/hd/ingreso.svg?v=1', './assets/saldo/iconos/hd/inicio.svg?v=1', './assets/saldo/iconos/hd/mas.svg?v=1', './assets/saldo/iconos/hd/movimientos.svg?v=1',
  './assets/saldo/iconos/hd/planes.svg?v=1', './assets/saldo/iconos/hd/registrar.svg?v=1', './assets/saldo/iconos/hd/respaldo.svg?v=1', './assets/saldo/iconos/hd/transporte.svg?v=1', './assets/saldo/iconos/hd/viajes.svg?v=1',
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
