import { DRIVE_SCOPE, validClientId } from './drive.js?v=19';

let token = null;
let expiresAt = 0;
let scriptPromise = null;

export function activeDriveToken() {
  return token && Date.now() < expiresAt - 60000 ? token : null;
}

export function disconnectDrive() { token = null; expiresAt = 0; }

function loadGoogleScript() {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client'; script.async = true;
    script.onload = () => window.google?.accounts?.oauth2 ? resolve() : reject(new Error('Google Identity Services no inició'));
    script.onerror = () => reject(new Error('No se pudo cargar el acceso a Google. Revisá la conexión.'));
    document.head.append(script);
  }).catch(error => { scriptPromise = null; throw error; });
  return scriptPromise;
}

export function prepareDriveAuth() { return loadGoogleScript(); }

export function connectDrive(clientId) {
  if (!validClientId(clientId)) throw new TypeError('Ingresá un ID de cliente OAuth web válido');
  if (!window.isSecureContext) throw new Error('Google requiere localhost o una dirección HTTPS autorizada.');
  if (!window.google?.accounts?.oauth2) throw new Error('Primero prepará la conexión con Google.');
  return new Promise((resolve, reject) => {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId.trim(), scope: DRIVE_SCOPE,
      callback: response => {
        if (response.error || !response.access_token || !window.google.accounts.oauth2.hasGrantedAllScopes(response, DRIVE_SCOPE)) {
          reject(new Error('Google no concedió el permiso solicitado para Drive.')); return;
        }
        token = response.access_token;
        expiresAt = Date.now() + Number(response.expires_in || 0) * 1000;
        resolve(token);
      },
      error_callback: error => reject(new Error(error?.type === 'popup_closed' ? 'Se canceló la conexión con Google.' : 'No se pudo abrir la autorización de Google.'))
    });
    client.requestAccessToken({ prompt: 'select_account' });
  });
}
