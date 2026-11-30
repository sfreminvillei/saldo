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

test('los recursos propios del shell existen y tienen contenido', () => {
  const bytes = assets.filter(path => path !== './').reduce((sum, asset) => {
    const url = new URL(asset, base);
    const size = statSync(resolve(root, decodeURIComponent(url.pathname.slice(base.pathname.length)))).size;
    assert.ok(size > 0, `${asset} está vacío`);
    return sum + size;
  }, 0);
  assert.ok(bytes > 0, 'El shell debe contener recursos');
});
