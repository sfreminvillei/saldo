# Drive opcional — configuración y uso

SALDO funciona sin Google. El respaldo en Drive requiere un **ID de cliente OAuth de aplicación web**, público y propio, y una cuenta de prueba. No ingreses un client secret. La app pide solo el permiso `https://www.googleapis.com/auth/drive.file` y guarda el token de acceso únicamente en memoria durante la sesión.

1. En Google Cloud Console, habilitá **Google Drive API**, configurá la pantalla de consentimiento y creá un **OAuth Client ID → Web application**. Si el proyecto está en modo de prueba, agregá la cuenta de Google a los usuarios de prueba.
2. Registrá como **Authorized JavaScript origin** la dirección exacta desde la que abrís SALDO. Para la instalación local habitual: `http://localhost:4173`. En producción usá un origen HTTPS. El mismo proyecto y client ID deben usarse en ambos dispositivos. No sirve abrir `index.html` mediante `file://`.
3. En **Más → Respaldo opcional en Google Drive**, pegá el client ID y pulsá **Activar respaldo**. Luego pulsá **Preparar conexión** y, cuando aparezca, **Conectar Google**. La segunda pulsación abre la autorización mediante un gesto directo.
4. Después de conectar, SALDO compara las versiones de Drive y envía las copias pendientes. Las copias tienen nombre `SALDO-…json`, son independientes e inmutables. **Revisar** valida huella y metadatos antes de mostrar la vista previa de restauración. **Descargar** permite guardar esa copia sin modificar los datos locales.

Cada cambio confirmado se guarda primero en IndexedDB y entra en una cola local. Los borradores del modo manual no se envían. La cola sobrevive a recargas y desconexiones; SALDO la procesa únicamente mientras la pestaña está abierta, hay conexión y el token sigue vigente. Al vencer la sesión, prepará y conectá Google de nuevo. **Pausar respaldo** conserva las copias y la cola; no borra archivos remotos.

Si hay versiones distintas, SALDO detiene la subida y muestra las copias. Podés revisar/restaurar una copia remota o elegir **Subir mi versión también** para conservar ambos historiales. No hay fusión automática entre dispositivos. Si restaurás una versión remota, el estado anterior queda en la copia local previa a la importación y puede deshacerse; revisá la cola antes de subir otra rama.

Las copias JSON de Drive **no están cifradas**. La confirmación local y la remota aparecen separadas en la pantalla. Un client ID de prueba sin configuración real permite revisar la interfaz y la cola, pero no demuestra una conexión a Drive.

SALDO no impone un máximo fijo al tamaño del JSON local o remoto. Las copias grandes dependen de la memoria y el espacio disponible del dispositivo, la conexión y la cuota de Drive; comprobá que una copia se confirme antes de considerarla remota.

Referencias oficiales: [configuración de OAuth web](https://developers.google.com/identity/oauth2/web/guides/get-google-api-clientid), [modelo de tokens](https://developers.google.com/identity/oauth2/web/guides/use-token-model), [subidas a Drive](https://developers.google.com/workspace/drive/api/guides/manage-uploads).
