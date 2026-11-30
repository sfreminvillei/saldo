import test from 'node:test';
import assert from 'node:assert/strict';
import { newState } from '../src/domain/ledger.js';
import { resetLocalWorkspace } from '../src/data/repository.js';

const names = ['committed', 'draft', 'meta', 'recovery', 'driveQueue'];

function memoryDatabase(initial) {
  const stores = Object.fromEntries(names.map(name => [name, new Map(initial[name] || [])]));
  return {
    stores,
    transaction(selected) {
      const pending = Object.fromEntries(selected.map(name => [name, new Map(stores[name])]));
      let inFlight = 0, aborted = false, scheduled = false;
      const tx = {
        objectStore(name) {
          return {
            get(key) {
              inFlight++;
              const request = {};
              queueMicrotask(() => {
                if (aborted) return;
                request.result = pending[name].get(key);
                request.onsuccess?.();
                inFlight--;
                finish();
              });
              return request;
            },
            clear() { pending[name].clear(); },
            put(value, key) { pending[name].set(key, value); }
          };
        },
        abort() { aborted = true; queueMicrotask(() => tx.onabort?.()); }
      };
      function finish() {
        if (scheduled || inFlight || aborted) return;
        scheduled = true;
        queueMicrotask(() => {
          if (aborted) return;
          for (const name of selected) stores[name] = pending[name];
          tx.oncomplete?.();
        });
      }
      return tx;
    }
  };
}

test('borrado local sustituye el conjunto y vacía las cinco colecciones en un commit', async () => {
  const old = { ...newState('antiguo'), revision: 7 };
  const db = memoryDatabase({
    committed: [['snapshot', old]], draft: [['snapshot', { state: old }]],
    meta: [['mode', 'manual'], ['driveEnabled', true]],
    recovery: [['undo', old]], driveQueue: [['pendiente', old]]
  });
  const fresh = await resetLocalWorkspace(db, 7, 'antiguo');
  assert.equal(fresh.revision, 0);
  assert.notEqual(fresh.datasetId, 'antiguo');
  assert.deepEqual([...db.stores.committed.entries()], [['snapshot', fresh]]);
  for (const name of names.slice(1)) assert.equal(db.stores[name].size, 0, `${name} no quedó vacío`);
});

test('una revisión o conjunto obsoleto aborta sin borrar nada', async () => {
  const old = { ...newState('antiguo'), revision: 4 };
  const db = memoryDatabase({ committed: [['snapshot', old]], draft: [['snapshot', { state: old }]], meta: [['mode', 'manual']] });
  await assert.rejects(resetLocalWorkspace(db, 3, 'antiguo'), /Conflicto/);
  await assert.rejects(resetLocalWorkspace(db, 4, 'otro'), /Conflicto/);
  assert.equal(db.stores.committed.get('snapshot'), old);
  assert.equal(db.stores.draft.size, 1);
  assert.equal(db.stores.meta.get('mode'), 'manual');
});
