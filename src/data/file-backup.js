export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url; anchor.download = name; anchor.style.display = 'none';
  document.body.append(anchor); anchor.click(); anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export async function loadFileHandle(db) {
  const transaction = db.transaction('meta', 'readonly');
  return new Promise((resolve, reject) => {
    const request = transaction.objectStore('meta').get('fileHandle');
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

export function storeFileHandle(db, handle) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('meta', 'readwrite');
    transaction.objectStore('meta').put(handle, 'fileHandle');
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error || new Error('No se pudo recordar el archivo'));
  });
}

export function clearFileHandle(db) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('meta', 'readwrite');
    transaction.objectStore('meta').delete('fileHandle');
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error || new Error('No se pudo desvincular el archivo'));
  });
}

export async function writeToHandle(handle, text, requestPermission = false) {
  if (!handle) return 'none';
  const options = { mode: 'readwrite' };
  let permission = await handle.queryPermission(options);
  if (permission !== 'granted' && requestPermission) permission = await handle.requestPermission(options);
  if (permission !== 'granted') return 'permission';
  const writable = await handle.createWritable();
  try { await writable.write(text); await writable.close(); }
  catch (error) { await writable.abort().catch(() => {}); throw error; }
  return 'saved';
}

export async function pickAndWrite(text, suggestedName) {
  if (typeof window.showSaveFilePicker !== 'function') return null;
  const handle = await window.showSaveFilePicker({ suggestedName, types: [{ description: 'Respaldo SALDO', accept: { 'application/json': ['.json'] } }] });
  const result = await writeToHandle(handle, text, true);
  if (result !== 'saved') throw new Error('No se concedió permiso para escribir el archivo');
  return handle;
}
