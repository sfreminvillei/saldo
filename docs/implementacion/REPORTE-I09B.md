# I09B — Google Drive opcional (03/12/2026)

Estado: **APROBADA con prueba real diferida**. El 03/12/2026, el usuario dispensó expresamente la verificación real de Drive para avanzar y decidió revisarla cuando esté completo el resto del proyecto. Esto no equivale a una prueba de conexión. I09A fue aprobada el mismo día. Rama `implementacion/i09b-drive-opcional`; vista previa `saldo/i09b-preview` en `sfreminvillei/saldo-preview`. `origin/main` intacto.

## Cambios

- Se conservan OAuth `drive.file`, token solo en memoria, copias remotas inmutables y cola local transaccional. La lista rechaza tokens de paginación repetidos; una carga solo se confirma si Drive devuelve ID y metadatos que coinciden con la versión y la huella. La confirmación local exige la versión y el conjunto aún pendientes. Los conflictos de historia se siguen resolviendo explícitamente, sin fusionar ni borrar remoto.
- Se eliminó el máximo fijo de 10 MB para respaldos JSON locales y de Drive. La integridad, migración y validación del contenido permanecen. El tamaño práctico depende de memoria, espacio, conexión y cuota de Drive.
- Se versionó el shell offline y los imports afectados. No se añadieron secretos ni dependencias.

## Pruebas y límites

- `npm test`: **67/67**. Incluye paginación, carga/descarga e integridad simuladas, expiración y cancelación OAuth, confirmación atómica y JSON válido de más de 10 MB. `node --check` de los cinco JS modificados y `sw.js`; `git diff --check` correctos.
- Chromium en origen aislado `127.0.0.1:4220`: Más sin desbordamiento a 320/390/844/1440 px; un Client ID sintético habilita una cola de una versión local tras confirmar apariencia. La cola permaneció en 1, sin confirmación remota, tras recargas online y offline bajo SW; sin errores de página. Navegación indicativa: 560 ms inicial, 191 ms repetida, 203 ms offline. Shell v61: **132 recursos / 7 169 980 bytes** sin comprimir y sin contar la entrada raíz; +685 bytes frente a I09A.
- **No hubo conexión real a Google Drive**, subida real ni restauración remota real. Un Client ID sintético prueba solo la interfaz y la cola. El usuario dispensó expresamente esa prueba para cerrar I09B y la dejó como validación futura. Safari/Android físicos pendientes.

## Revisión manual

1. Abrir Más y comprobar que Drive se presenta como opcional y que la cola local se distingue de una copia confirmada remota.
2. Con datos **sintéticos** y un Client ID web autorizado para el origen de prueba, conectar una cuenta de prueba; comprobar subida, listado, descarga, vista previa y restauración sin tocar datos reales.
3. Cortar la conexión antes de enviar otra versión, recargar y confirmar que sigue pendiente; reconectar y comprobar la confirmación remota.
4. Crear dos historias divergentes de prueba y verificar que la app detiene la subida y pide elegir; cerrar la conexión y comprobar que no se borran copias remotas.

Modelo recomendado para I10, tras desbloqueo y aprobación: **Sol Alto**, según `MODELOS.md`.
