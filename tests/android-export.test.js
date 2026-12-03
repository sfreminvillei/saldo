import test from 'node:test';
import assert from 'node:assert/strict';
import { downloadBlob } from '../src/data/file-backup.js';

test('la exportación Android entrega el respaldo completo por bloques al selector nativo', async () => {
  const chunks = [];
  let requested;
  let finished = false;
  globalThis.location = { host: 'appassets.androidplatform.net' };
  globalThis.window = {
    alert(message) { throw new Error(message); },
    SaldoAndroid: {
      beginExport(name, mime) { requested = { name, mime }; return true; },
      appendExport(base64) { chunks.push(Buffer.from(base64, 'base64')); return true; },
      finishExport() { finished = true; return true; },
      abortExport() { throw new Error('La exportación no debía abortarse'); },
    },
  };
  try {
    const data = JSON.stringify({ items: Array.from({ length: 5000 }, (_, i) => `operación-${i}`) });
    await downloadBlob(new Blob([data], { type: 'application/json' }), 'respaldo.json');
    assert.deepEqual(requested, { name: 'respaldo.json', mime: 'application/json' });
    assert.ok(chunks.length > 1);
    assert.equal(Buffer.concat(chunks).toString(), data);
    assert.equal(finished, true);
  } finally {
    delete globalThis.window;
    delete globalThis.location;
  }
});
