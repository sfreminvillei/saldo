import test from 'node:test';
import assert from 'node:assert/strict';
import { newState } from '../src/domain/ledger.js';
import { createDriveApi, driveBackup, sha256, classifyRemote, validClientId } from '../src/data/drive.js';
import { connectDrive, activeDriveToken, disconnectDrive } from '../src/data/drive-auth.js';
import { confirmDriveSnapshot } from '../src/data/repository.js';

const snapshot = () => newState('dataset-123');
const fileFor = async state => ({ id: 'file-1', name: 'SALDO.json', mimeType: 'application/json', size: String(new TextEncoder().encode(driveBackup(state)).length), createdTime: '2026-11-29T10:00:00Z', appProperties: {
  saldo: 'backup-v1', datasetId: state.datasetId, snapshotId: state.snapshotId,
  parentSnapshotId: state.parentSnapshotId || '', sha256: await sha256(driveBackup(state))
} });

test('Drive: respaldo determinista y relaciones entre versiones', async () => {
  const state = snapshot();
  assert.equal(driveBackup(state), driveBackup(state));
  assert.equal((await sha256(driveBackup(state))).length, 64);
  assert.equal(classifyRemote(state, state), 'misma-version');
  assert.equal(classifyRemote({ ...state, snapshotId: 'hijo', parentSnapshotId: state.snapshotId }, state), 'local-posterior');
  assert.equal(classifyRemote(state, { ...state, snapshotId: 'hijo', parentSnapshotId: state.snapshotId }), 'remota-posterior');
  assert.equal(classifyRemote(state, { ...state, snapshotId: 'otra' }), 'divergente');
  assert.equal(classifyRemote(state, { ...state, datasetId: 'otro' }), 'otro-conjunto');
  assert.equal(validClientId('123-abc.apps.googleusercontent.com'), true);
  assert.equal(validClientId('secreto'), false);
});

test('Drive simulado: lista paginada, carga inmutable y descarga íntegra', async () => {
  const state = snapshot();
  const file = await fileFor(state);
  const calls = [];
  const fetcher = async (url, options) => {
    calls.push({ url: String(url), options });
    if (String(url).includes('uploadType=resumable')) return { ok: true, headers: new Headers({ Location: 'https://www.googleapis.com/upload/session-1' }) };
    if (String(url).includes('upload/session-1')) return { ok: true, json: async () => file };
    if (String(url).includes('alt=media')) return { ok: true, text: async () => driveBackup(state) };
    if (String(url).includes('pageToken=next')) return { ok: true, json: async () => ({ files: [file] }) };
    return { ok: true, json: async () => ({ files: [], nextPageToken: 'next' }) };
  };
  const api = createDriveApi('token-temporal', fetcher);
  assert.deepEqual(await api.list(), [file]);
  const uploaded = await api.upload(state);
  assert.equal(uploaded.file.id, file.id);
  assert.equal(uploaded.hash, file.appProperties.sha256);
  assert.deepEqual((await api.download(file)).backup.snapshot, state);
  assert.ok(calls.every(call => call.options.headers.Authorization === 'Bearer token-temporal' && call.options.cache === 'no-store'));
  assert.equal(calls.find(call => call.options.method === 'PUT').options.headers['Content-Range'].startsWith('bytes 0-'), true);
});

test('Drive simulado: corrupción, permiso vencido y cancelación no se confunden con éxito', async () => {
  const state = snapshot();
  const file = await fileFor(state);
  await assert.rejects(createDriveApi('token', async () => ({ ok: true, text: async () => 'alterado' })).download(file), /huella/);
  await assert.rejects(createDriveApi('token', async () => ({ ok: false, status: 401 })).list(), /venció/);
  await assert.rejects(createDriveApi('token', async () => ({ ok: false, status: 503 })).list(), /503/);
});

test('Drive rechaza páginas repetidas y confirmaciones de carga con metadatos alterados', async () => {
  const state = snapshot();
  const file = await fileFor(state);
  const repeated = createDriveApi('token', async () => ({ ok: true, json: async () => ({ files: [], nextPageToken: 'misma' }) }));
  await assert.rejects(repeated.list(), /repitió una página/);
  const upload = createDriveApi('token', async url => String(url).includes('uploadType=resumable')
    ? { ok: true, headers: new Headers({ Location: 'https://www.googleapis.com/upload/session-1' }) }
    : { ok: true, json: async () => ({ ...file, appProperties: { ...file.appProperties, parentSnapshotId: 'alterado' } }) });
  await assert.rejects(upload.upload(state), /metadatos/);
});

test('la confirmación remota retira solo la versión pendiente que corresponde', async () => {
  const state = snapshot();
  const stores = { driveQueue: new Map([[state.snapshotId, state]]), meta: new Map() };
  const db = { transaction() {
    const pending = { driveQueue: new Map(stores.driveQueue), meta: new Map(stores.meta) };
    let aborted = false;
    const tx = { objectStore(name) { return {
      get(key) { const request = {}; queueMicrotask(() => { if (aborted) return; request.result = pending[name].get(key); request.onsuccess?.(); if (!aborted) queueMicrotask(() => { stores.driveQueue = pending.driveQueue; stores.meta = pending.meta; tx.oncomplete?.(); }); }); return request; },
      delete(key) { pending[name].delete(key); }, put(value, key) { pending[name].set(key, value); }
    }; }, abort() { aborted = true; queueMicrotask(() => tx.onabort?.()); } };
    return tx;
  } };
  const confirmation = { snapshotId: state.snapshotId, datasetId: state.datasetId, fileId: 'file-1', hash: await sha256(driveBackup(state)), at: new Date().toISOString() };
  await assert.rejects(confirmDriveSnapshot(db, state.snapshotId, { ...confirmation, datasetId: 'otro' }), /cambió/);
  assert.equal(stores.driveQueue.size, 1);
  await confirmDriveSnapshot(db, state.snapshotId, confirmation);
  assert.equal(stores.driveQueue.size, 0);
  assert.deepEqual(stores.meta.get('driveConfirmed'), confirmation);
  await assert.rejects(confirmDriveSnapshot(db, state.snapshotId, confirmation), /cambió/);
});

test('OAuth simulado: cancelación, permiso y vencimiento permanecen en memoria', async () => {
  const originalWindow = globalThis.window;
  try {
    let config;
    globalThis.window = { isSecureContext: true, google: { accounts: { oauth2: {
      hasGrantedAllScopes: response => response.scope === 'https://www.googleapis.com/auth/drive.file',
      initTokenClient: options => { config = options; return { requestAccessToken: () => options.error_callback({ type: 'popup_closed' }) }; }
    } } } };
    await assert.rejects(connectDrive('123-app.apps.googleusercontent.com'), /canceló/);
    assert.equal(activeDriveToken(), null);
    window.google.accounts.oauth2.initTokenClient = options => ({ requestAccessToken: () => options.callback({ access_token: 'temporal', scope: 'otro', expires_in: 3600 }) });
    await assert.rejects(connectDrive('123-app.apps.googleusercontent.com'), /permiso/);
    window.google.accounts.oauth2.initTokenClient = options => ({ requestAccessToken: () => options.callback({ access_token: 'temporal', scope: 'https://www.googleapis.com/auth/drive.file', expires_in: 3600 }) });
    await connectDrive('123-app.apps.googleusercontent.com');
    assert.equal(activeDriveToken(), 'temporal');
    window.google.accounts.oauth2.initTokenClient = options => ({ requestAccessToken: () => options.callback({ access_token: 'caducado', scope: 'https://www.googleapis.com/auth/drive.file', expires_in: 1 }) });
    await connectDrive('123-app.apps.googleusercontent.com');
    assert.equal(activeDriveToken(), null);
    disconnectDrive(); assert.equal(activeDriveToken(), null);
    assert.equal(config.client_id, '123-app.apps.googleusercontent.com');
  } finally { disconnectDrive(); globalThis.window = originalWindow; }
});
