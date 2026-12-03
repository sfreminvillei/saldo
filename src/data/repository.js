import { newState, validateState, SCHEMA_VERSION } from '../domain/ledger.js?v=15';
import { migrateState } from './migrations.js?v=15';

const DATABASE = 'saldo-v1';
const VERSION = 3;
const STORES = ['committed', 'draft', 'meta', 'recovery', 'driveQueue'];
const KEY = 'snapshot';

const resultOf = request => new Promise((resolve, reject) => {
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});
const transactionPromise = (db, stores, work) => new Promise((resolve, reject) => {
  const transaction = db.transaction(stores, 'readwrite');
  let result;
  let reason;
  transaction.oncomplete = () => resolve(result);
  transaction.onabort = () => reject(reason || transaction.error || new Error('No se pudo guardar en este dispositivo'));
  transaction.onerror = () => { reason ||= transaction.error; };
  const fail = error => { reason = error; transaction.abort(); };
  const done = value => { result = value; };
  work(transaction, fail, done);
});
const checkRevision = (current, expected, nextDataset) => {
  if ((current?.revision ?? 0) !== expected || (current && nextDataset && current.datasetId !== nextDataset)) throw new Error('Conflicto: otra pestaña cambió los datos. Exportá tu borrador o recargá.');
};
const queueIfEnabled = (transaction, saved, fail) => {
  const request = transaction.objectStore('meta').get('driveEnabled');
  request.onsuccess = () => { if (request.result === true) transaction.objectStore('driveQueue').put(saved, saved.snapshotId); };
  request.onerror = () => fail(request.error);
};

export function openDatabase(onVersionChange) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, VERSION);
    request.onupgradeneeded = () => {
      for (const name of STORES) if (!request.result.objectStoreNames.contains(name)) request.result.createObjectStore(name);
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => { db.close(); onVersionChange?.(); };
      resolve(db);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Otra pestaña bloquea la actualización de la base de datos'));
  });
}

async function migrateCommitted(db, source) {
  const migrated = migrateState(source);
  return transactionPromise(db, ['committed', 'draft', 'recovery', 'meta', 'driveQueue'], (transaction, fail, done) => {
    const committed = transaction.objectStore('committed');
    const request = committed.get(KEY);
    const draftStore = transaction.objectStore('draft');
    const draftRequest = draftStore.get(KEY);
    let current, draft, ready = 0;
    const finish = () => {
      if (++ready < 2) return;
      try {
        if (current?.schemaVersion !== source.schemaVersion || current?.revision !== source.revision) throw new Error('Los datos cambiaron durante la migración');
        if (draft && draft.baseRevision !== source.revision) throw new Error('El borrador no corresponde a la versión anterior');
        transaction.objectStore('recovery').put(source, `before-v${SCHEMA_VERSION}`);
        const next = { ...migrated, revision: source.revision + 1, snapshotId: crypto.randomUUID(), parentSnapshotId: source.snapshotId || null, updatedAt: new Date().toISOString() };
        committed.put(next, KEY);
        queueIfEnabled(transaction, next, fail);
        const nextDraft = draft ? { ...draft, baseRevision: next.revision, state: migrateState(draft.state) } : null;
        if (nextDraft) draftStore.put(nextDraft, KEY);
        done({ committed: next, draft: nextDraft });
      } catch (error) { fail(error); }
    };
    request.onsuccess = () => { current = request.result; finish(); };
    request.onerror = () => fail(request.error);
    draftRequest.onsuccess = () => { draft = draftRequest.result; finish(); };
    draftRequest.onerror = () => fail(draftRequest.error);
  });
}

export async function loadWorkspace(db) {
  const transaction = db.transaction(STORES, 'readonly');
  const committedRequest = transaction.objectStore('committed').get(KEY);
  const draftRequest = transaction.objectStore('draft').get(KEY);
  const modeRequest = transaction.objectStore('meta').get('mode');
  const undoRequest = transaction.objectStore('recovery').get('undo');
  let [stored, draft, mode, undo] = await Promise.all([resultOf(committedRequest), resultOf(draftRequest), resultOf(modeRequest), resultOf(undoRequest)]);
  let committed = stored ? migrateState(stored) : newState();
  if (stored && stored.schemaVersion < SCHEMA_VERSION) {
    const migrated = await migrateCommitted(db, stored);
    committed = migrated.committed; draft = migrated.draft;
  }
  if (draft) {
    if (!Number.isSafeInteger(draft.baseRevision) || !Number.isSafeInteger(draft.draftRevision) || draft.draftRevision < 1) throw new TypeError('Borrador dañado; no se modificó nada');
    draft.state = migrateState(draft.state);
  }
  return { committed, draft: draft || null, mode: mode === 'manual' ? 'manual' : 'automatic', undo: undo || null };
}

export function saveCommitted(db, expectedRevision, next, expectedDraftRevision = null) {
  validateState(next);
  return transactionPromise(db, ['committed', 'draft', 'recovery', 'meta', 'driveQueue'], (transaction, fail, done) => {
    const committed = transaction.objectStore('committed');
    const draftStore = transaction.objectStore('draft');
    const currentRequest = committed.get(KEY);
    const draftRequest = draftStore.get(KEY);
    let current, draft, ready = 0;
    const finish = () => {
      if (++ready < 2) return;
      try {
        checkRevision(current, expectedRevision, next.datasetId);
        if (expectedDraftRevision == null && draft) throw new Error('Hay un borrador pendiente; resolvelo antes de guardar automáticamente');
        if (expectedDraftRevision != null && (!draft || draft.draftRevision !== expectedDraftRevision || draft.baseRevision !== expectedRevision)) throw new Error('El borrador cambió en otra pestaña');
        const saved = { ...next, revision: expectedRevision + 1, parentSnapshotId: current?.snapshotId ?? null, updatedAt: new Date().toISOString() };
        if (current) transaction.objectStore('recovery').put({ state: current, fromRevision: saved.revision }, 'undo');
        committed.put(saved, KEY);
        queueIfEnabled(transaction, saved, fail);
        if (draft) draftStore.delete(KEY);
        done(saved);
      } catch (error) { fail(error); }
    };
    currentRequest.onsuccess = () => { current = currentRequest.result; finish(); };
    currentRequest.onerror = () => fail(currentRequest.error);
    draftRequest.onsuccess = () => { draft = draftRequest.result; finish(); };
    draftRequest.onerror = () => fail(draftRequest.error);
  });
}

export function saveDraft(db, baseRevision, expectedDraftRevision, next) {
  validateState(next);
  return transactionPromise(db, ['committed', 'draft'], (transaction, fail, done) => {
    const committedRequest = transaction.objectStore('committed').get(KEY);
    const draftStore = transaction.objectStore('draft');
    const draftRequest = draftStore.get(KEY);
    let current, draft, ready = 0;
    const finish = () => {
      if (++ready < 2) return;
      try {
        checkRevision(current, baseRevision, next.datasetId);
        if ((draft?.draftRevision ?? 0) !== expectedDraftRevision) throw new Error('El borrador cambió en otra pestaña');
        const saved = { state: next, baseRevision, draftRevision: expectedDraftRevision + 1, updatedAt: new Date().toISOString() };
        draftStore.put(saved, KEY);
        done(saved);
      } catch (error) { fail(error); }
    };
    committedRequest.onsuccess = () => { current = committedRequest.result; finish(); };
    committedRequest.onerror = () => fail(committedRequest.error);
    draftRequest.onsuccess = () => { draft = draftRequest.result; finish(); };
    draftRequest.onerror = () => fail(draftRequest.error);
  });
}

export function discardDraft(db, expectedDraftRevision) {
  return transactionPromise(db, ['draft'], (transaction, fail, done) => {
    const store = transaction.objectStore('draft');
    const request = store.get(KEY);
    request.onsuccess = () => {
      if (!request.result || request.result.draftRevision !== expectedDraftRevision) { fail(new Error('El borrador cambió en otra pestaña')); return; }
      store.delete(KEY); done(true);
    };
    request.onerror = () => fail(request.error);
  });
}

export function setMode(db, mode) {
  if (!['automatic', 'manual'].includes(mode)) throw new TypeError('Modo inválido');
  return transactionPromise(db, ['meta', 'draft'], (transaction, fail, done) => {
    const request = transaction.objectStore('draft').get(KEY);
    request.onsuccess = () => {
      if (request.result) { fail(new Error('Guardá o descartá el borrador antes de cambiar el modo')); return; }
      transaction.objectStore('meta').put(mode, 'mode'); done(mode);
    };
    request.onerror = () => fail(request.error);
  });
}

export function replaceWithImport(db, expectedRevision, imported) {
  validateState(imported);
  return transactionPromise(db, ['committed', 'draft', 'recovery', 'meta', 'driveQueue'], (transaction, fail, done) => {
    const committed = transaction.objectStore('committed');
    const draftStore = transaction.objectStore('draft');
    const currentRequest = committed.get(KEY);
    const draftRequest = draftStore.get(KEY);
    let current, draft, ready = 0;
    const finish = () => {
      if (++ready < 2) return;
      try {
        checkRevision(current, expectedRevision);
        if (draft) throw new Error('Resolvé el borrador antes de importar');
        const next = { ...imported, revision: expectedRevision + 1, snapshotId: crypto.randomUUID(), parentSnapshotId: current?.snapshotId ?? null, updatedAt: new Date().toISOString(), audit: [...imported.audit, { action: 'backup.import', at: new Date().toISOString() }].slice(-100) };
        if (current) {
          transaction.objectStore('recovery').put(current, 'before-import');
          transaction.objectStore('recovery').put({ state: current, fromRevision: next.revision }, 'undo');
        }
        committed.put(next, KEY); queueIfEnabled(transaction, next, fail); done(next);
      } catch (error) { fail(error); }
    };
    currentRequest.onsuccess = () => { current = currentRequest.result; finish(); };
    currentRequest.onerror = () => fail(currentRequest.error);
    draftRequest.onsuccess = () => { draft = draftRequest.result; finish(); };
    draftRequest.onerror = () => fail(draftRequest.error);
  });
}

export function resetLocalWorkspace(db, expectedRevision, expectedDatasetId) {
  return transactionPromise(db, STORES, (transaction, fail, done) => {
    const request = transaction.objectStore('committed').get(KEY);
    request.onsuccess = () => {
      try {
        checkRevision(request.result, expectedRevision, expectedDatasetId);
        const fresh = newState();
        for (const name of STORES) transaction.objectStore(name).clear();
        transaction.objectStore('committed').put(fresh, KEY);
        done(fresh);
      } catch (error) { fail(error); }
    };
    request.onerror = () => fail(request.error);
  });
}

export function undoLast(db, expectedRevision) {
  return transactionPromise(db, ['committed', 'draft', 'recovery', 'meta', 'driveQueue'], (transaction, fail, done) => {
    const committed = transaction.objectStore('committed');
    const recovery = transaction.objectStore('recovery');
    const currentRequest = committed.get(KEY);
    const draftRequest = transaction.objectStore('draft').get(KEY);
    const undoRequest = recovery.get('undo');
    let current, draft, undo, ready = 0;
    const finish = () => {
      if (++ready < 3) return;
      try {
        checkRevision(current, expectedRevision);
        if (draft) throw new Error('Resolvé el borrador antes de deshacer');
        if (!undo || undo.fromRevision !== current?.revision) throw new Error('No hay un cambio reciente que deshacer');
        const next = { ...migrateState(undo.state), revision: current.revision + 1, snapshotId: crypto.randomUUID(), parentSnapshotId: current.snapshotId, updatedAt: new Date().toISOString(), audit: [...undo.state.audit, { action: 'undo', at: new Date().toISOString() }].slice(-100) };
        committed.put(next, KEY); queueIfEnabled(transaction, next, fail); recovery.delete('undo'); done(next);
      } catch (error) { fail(error); }
    };
    currentRequest.onsuccess = () => { current = currentRequest.result; finish(); };
    currentRequest.onerror = () => fail(currentRequest.error);
    draftRequest.onsuccess = () => { draft = draftRequest.result; finish(); };
    draftRequest.onerror = () => fail(draftRequest.error);
    undoRequest.onsuccess = () => { undo = undoRequest.result; finish(); };
    undoRequest.onerror = () => fail(undoRequest.error);
  });
}

export async function readRecovery(db, key) {
  if (!['before-v2', 'before-v3', 'before-v4', 'before-v5', 'before-v6', 'before-import'].includes(key)) throw new TypeError('Copia de recuperación desconocida');
  const transaction = db.transaction('recovery', 'readonly');
  return resultOf(transaction.objectStore('recovery').get(key));
}

export async function loadDriveSettings(db) {
  const transaction = db.transaction(['meta', 'driveQueue'], 'readonly');
  const meta = transaction.objectStore('meta');
  const [clientId, enabled, confirmed, queue] = await Promise.all([
    resultOf(meta.get('driveClientId')), resultOf(meta.get('driveEnabled')),
    resultOf(meta.get('driveConfirmed')), resultOf(transaction.objectStore('driveQueue').getAll())
  ]);
  return { clientId: clientId || '', enabled: enabled === true, confirmed: confirmed || null,
    queue: queue.sort((a, b) => a.updatedAt.localeCompare(b.updatedAt) || a.revision - b.revision) };
}

export function configureDrive(db, clientId, enabled) {
  if (typeof clientId !== 'string' || clientId.length > 200) throw new TypeError('ID de cliente inválido');
  return transactionPromise(db, ['meta', 'committed', 'driveQueue'], (transaction, fail, done) => {
    const meta = transaction.objectStore('meta');
    const request = transaction.objectStore('committed').get(KEY);
    request.onsuccess = () => {
      meta.put(clientId.trim(), 'driveClientId'); meta.put(enabled === true, 'driveEnabled');
      if (enabled && request.result) transaction.objectStore('driveQueue').put(request.result, request.result.snapshotId);
      done(true);
    };
    request.onerror = () => fail(request.error);
  });
}

export function confirmDriveSnapshot(db, snapshotId, confirmation) {
  if (!confirmation || confirmation.snapshotId !== snapshotId || typeof confirmation.datasetId !== 'string' || typeof confirmation.fileId !== 'string' || !confirmation.fileId || !/^[a-f0-9]{64}$/.test(confirmation.hash) || !Number.isFinite(Date.parse(confirmation.at))) throw new TypeError('Confirmación remota inválida');
  return transactionPromise(db, ['meta', 'driveQueue'], (transaction, fail, done) => {
    const queue = transaction.objectStore('driveQueue');
    const request = queue.get(snapshotId);
    request.onsuccess = () => {
      if (!request.result || request.result.snapshotId !== snapshotId || request.result.datasetId !== confirmation.datasetId) { fail(new Error('La versión pendiente cambió')); return; }
      queue.delete(snapshotId);
      transaction.objectStore('meta').put(confirmation, 'driveConfirmed');
      done(true);
    };
    request.onerror = () => fail(request.error);
  });
}
