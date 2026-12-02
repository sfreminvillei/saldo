import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const worker = readFileSync(resolve(root, 'sw.js'), 'utf8');
const block = worker.match(/const ASSETS = \[([\s\S]*?)\];/)?.[1];
assert.ok(block, 'La lista de recursos del service worker debe ser legible');
const assets = [...block.matchAll(/'([^']+)'/g)].map(match => match[1]);
const base = new URL('https://example.test/saldo/');
const urls = new Set(assets.map(path => new URL(path, base).href));

test('el shell offline incluye cada módulo importado con la misma versión', () => {
  assert.equal(urls.size, assets.length, 'No debe haber recursos duplicados');
  for (const asset of assets.filter(path => path.endsWith('.js') || path.includes('.js?'))) {
    const url = new URL(asset, base);
    const filename = resolve(root, decodeURIComponent(url.pathname.slice(base.pathname.length)));
    const source = readFileSync(filename, 'utf8');
    for (const match of source.matchAll(/\bfrom\s+['"]([^'"]+)['"]/g)) {
      const imported = new URL(match[1], url).href;
      assert.ok(urls.has(imported), `${asset} importa ${match[1]} que no está en el shell offline`);
    }
  }
});

test('HTML, CSS de marca y manifest apuntan a recursos precargados', () => {
  const html = readFileSync(resolve(root, 'index.html'), 'utf8');
  for (const match of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
    if (match[1].startsWith('#')) continue;
    const url = new URL(match[1], base);
    if (url.origin === base.origin) assert.ok(urls.has(url.href), `index.html referencia ${match[1]} fuera del shell`);
  }
  const cssUrl = new URL('./styles/brand.css?v=4', base);
  const css = readFileSync(resolve(root, 'styles/brand.css'), 'utf8');
  for (const match of css.matchAll(/url\("([^"]+)"\)/g)) {
    assert.ok(urls.has(new URL(match[1], cssUrl).href), `brand.css referencia ${match[1]} fuera del shell`);
  }
  const manifest = JSON.parse(readFileSync(resolve(root, 'manifest.webmanifest'), 'utf8'));
  for (const icon of manifest.icons) {
    const url = new URL(icon.src, base);
    assert.ok(urls.has(url.href), `manifest referencia ${icon.src} fuera del shell`);
    const png = readFileSync(resolve(root, decodeURIComponent(url.pathname.slice(base.pathname.length))));
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `${icon.src} no es PNG`);
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, icon.sizes, `${icon.src} tiene dimensiones incorrectas`);
  }
  assert.deepEqual(manifest.icons.map(icon => icon.purpose), ['any', 'any', 'maskable']);
});

test('los recursos propios del shell existen y tienen contenido', () => {
  const bytes = assets.filter(path => path !== './').reduce((sum, asset) => {
    const url = new URL(asset, base);
    const size = statSync(resolve(root, decodeURIComponent(url.pathname.slice(base.pathname.length)))).size;
    assert.ok(size > 0, `${asset} está vacío`);
    return sum + size;
  }, 0);
  assert.ok(bytes > 0, 'El shell debe contener recursos');
});

test('los 15 iconos del kit tienen las cuatro variantes oficiales en el shell', () => {
  const names = ['alimentacion', 'ahorro', 'brujula', 'fondos', 'gasto', 'hogar', 'ingreso', 'inicio', 'mas', 'movimientos', 'planes', 'registrar', 'respaldo', 'transporte', 'viajes'];
  for (const theme of ['ec', 'hc', 'ed', 'hd']) for (const name of names) {
    const path = `./assets/saldo/iconos/${theme}/${name}.svg?v=1`;
    assert.ok(assets.includes(path), `${path} debe estar disponible sin conexión`);
    assert.match(readFileSync(resolve(root, path.slice(2).split('?')[0]), 'utf8'), /<svg\b/, `${path} debe ser SVG`);
  }
});

test('las cuatro ilustraciones y sus variantes 480 están disponibles sin conexión', () => {
  assert.doesNotMatch(block, /^\s*\+\s*'/m, 'Una ruta no debe convertirse en una expresión numérica');
  for (const name of ['ahorro-fondos', 'brujula-financiera', 'gastos-control', 'metas-planes']) {
    for (const suffix of ['', '-480']) {
      const path = `./assets/saldo/ilustraciones/${name}${suffix}.webp?v=1`;
      assert.ok(assets.includes(path), `${path} debe estar disponible sin conexión`);
      const data = readFileSync(resolve(root, path.slice(2).split('?')[0]));
      assert.equal(data.toString('ascii', 0, 4), 'RIFF');
      assert.equal(data.toString('ascii', 8, 12), 'WEBP');
    }
  }
});

test('las ilustraciones editoriales usadas tienen tres variantes WebP precargadas', () => {
  for (const name of ['apariencia', 'categorias', 'cuentas-reales', 'distribucion-ingresos', 'guardado-local', 'planificacion', 'primeros-pasos', 'privacidad-visual', 'respaldo-recuperacion']) {
    for (const suffix of ['-480', '-960', '']) {
      const path = `./assets/saldo/ilustraciones/expansion/${name}${suffix}.webp?v=1`;
      assert.ok(assets.includes(path), `${path} debe estar disponible sin conexión`);
      const data = readFileSync(resolve(root, path.slice(2).split('?')[0]));
      assert.equal(data.toString('ascii', 0, 4), 'RIFF');
      assert.equal(data.toString('ascii', 8, 12), 'WEBP');
    }
  }
});
