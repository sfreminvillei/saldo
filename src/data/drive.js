import { makeBackup, parseBackup } from './backup.js?v=18';

export const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
const API = 'https://www.googleapis.com/drive/v3/files';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files';
const MIME = 'application/json';
const FIELDS = 'nextPageToken,files(id,name,mimeType,size,createdTime,appProperties)';

export function validClientId(value) {
  return typeof value === 'string' && /^[0-9]+-[a-z0-9_-]+\.apps\.googleusercontent\.com$/.test(value.trim());
}

export function driveBackup(snapshot) {
  return makeBackup(snapshot, 'committed', snapshot.updatedAt);
}

export async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

export function classifyRemote(local, remote) {
  if (local.datasetId !== remote.datasetId) return 'otro-conjunto';
  if (local.snapshotId === remote.snapshotId) return 'misma-version';
  if (local.parentSnapshotId === remote.snapshotId) return 'local-posterior';
  if (remote.parentSnapshotId === local.snapshotId) return 'remota-posterior';
  return 'divergente';
}

export function createDriveApi(token, fetcher = fetch) {
  if (!token) throw new TypeError('Falta conexión con Google');
  const request = async (url, options = {}) => {
    const response = await fetcher(url, { ...options, headers: { Authorization: `Bearer ${token}`, ...options.headers }, cache: 'no-store' });
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) throw Object.assign(new Error('La sesión de Drive venció o perdió permiso. Reconectá Google.'), { code: 'auth' });
      throw new Error(`Drive respondió ${response.status}. El respaldo sigue pendiente en este dispositivo.`);
    }
    return response;
  };
  return {
    async list() {
      let pageToken = '', files = []; const seen = new Set();
      do {
        if (seen.has(pageToken)) throw new Error('Drive repitió una página de resultados; no se confirmó ninguna copia.');
        seen.add(pageToken);
        const url = new URL(API);
        url.searchParams.set('q', "trashed = false and appProperties has { key='saldo' and value='backup-v1' }");
        url.searchParams.set('fields', FIELDS); url.searchParams.set('pageSize', '100');
        if (pageToken) url.searchParams.set('pageToken', pageToken);
        const data = await (await request(url)).json();
        files = files.concat(data.files || []); pageToken = data.nextPageToken || '';
      } while (pageToken);
      return files.filter(file => file.mimeType === MIME && file.appProperties?.saldo === 'backup-v1' &&
        typeof file.appProperties.datasetId === 'string' && typeof file.appProperties.snapshotId === 'string' &&
        /^[a-f0-9]{64}$/.test(file.appProperties.sha256 || ''));
    },
    async upload(snapshot) {
      const text = driveBackup(snapshot);
      const bytes = new TextEncoder().encode(text);
      const hash = await sha256(text);
      const metadata = { name: `SALDO-${snapshot.datasetId.slice(0, 8)}-${snapshot.snapshotId}.json`, mimeType: MIME,
        description: 'Respaldo SALDO versionado. Contiene datos financieros sin cifrar.',
        appProperties: { saldo: 'backup-v1', datasetId: snapshot.datasetId, snapshotId: snapshot.snapshotId,
          parentSnapshotId: snapshot.parentSnapshotId || '', sha256: hash } };
      const start = await request(`${UPLOAD}?uploadType=resumable&fields=id,name,createdTime,appProperties`, {
        method: 'POST', headers: { 'Content-Type': MIME, 'X-Upload-Content-Type': MIME, 'X-Upload-Content-Length': String(bytes.length) }, body: JSON.stringify(metadata)
      });
      const location = start.headers.get('Location');
      if (!location || !location.startsWith('https://www.googleapis.com/')) throw new Error('Drive no devolvió una dirección de carga válida; la copia queda pendiente.');
      const done = await request(location, { method: 'PUT', headers: { 'Content-Type': MIME, 'Content-Range': `bytes 0-${bytes.length - 1}/${bytes.length}` }, body: bytes });
      const file = await done.json();
      if (!file?.id || file.appProperties?.saldo !== 'backup-v1' || file.appProperties?.datasetId !== snapshot.datasetId || file.appProperties?.snapshotId !== snapshot.snapshotId || (file.appProperties?.parentSnapshotId || '') !== (snapshot.parentSnapshotId || '') || file.appProperties?.sha256 !== hash) throw new Error('Drive no confirmó los metadatos de la copia; la versión local sigue pendiente.');
      return { file, hash };
    },
    async download(file) {
      if (!file?.id || file.appProperties?.saldo !== 'backup-v1') throw new TypeError('Copia de Drive no reconocida');
      const response = await request(`${API}/${encodeURIComponent(file.id)}?alt=media`);
      const text = await response.text();
      const hash = await sha256(text);
      if (hash !== file.appProperties.sha256) throw new Error('El contenido de Drive no coincide con su huella; no se restauró nada.');
      const backup = parseBackup(text);
      if (backup.kind !== 'committed' || backup.snapshot.datasetId !== file.appProperties.datasetId || backup.snapshot.snapshotId !== file.appProperties.snapshotId || (backup.snapshot.parentSnapshotId || '') !== file.appProperties.parentSnapshotId) throw new Error('Los metadatos de Drive no coinciden con la copia; no se restauró nada.');
      return { backup, text, hash };
    }
  };
}
