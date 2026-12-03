# Pruebas ejecutadas — fases 0, 1A y 1B

## Integración I03 — 2026-12-01

- `npm test`: 49/49; `node --check` en app, ledger, repositorio, migraciones, backup, Drive, Drive Auth, apariencia y SW, más `git diff --check`: exit 0. Prueba del shell y de mapeo de apariencias: 6/6.
- Shell v41: 36 entradas, 35 archivos, 529 840 bytes sin comprimir; sin límite fijo. Contraste calculado de pares principales en ec/hc/ed/hd: texto principal/papel 7,20:1 como mínimo; secundario/papel 5,57:1; selección/papel mezclado 8,03:1. Falta auditoría visual completa de foco y zoom 200 %.
- Chromium en origen aislado `127.0.0.1:4194`: cambio inmediato entre ec/hc/ed/hd con fondo y logo correspondientes; aplicación de hd persistió al recargar; con `data-sw-state=controlled` y servidor detenido, la recarga conservó tema y logo. Fondo sintético «Prueba I03» CRC 125,50 guardado: texto y etiqueta accesible `₡125,50`, decimal `,50` subordinado, fuente Bodoni Moda 600. Sin datos reales. No se comprobó instalación física ni Firefox/iOS.

## Integración I02 — 2026-11-30

- Segunda corrección visual en rama `implementacion/i02-marca-ajuste`: `npm test` 46/46, prueba focalizada del shell 3/3, `node --check` de SW y test y `git diff --check` sin errores. Las cuatro variantes tienen transformaciones consistentes y no contienen `<text>`. Shell `v39`: 33 entradas, 32 archivos, 518 187 bytes sin comprimir. Chromium en origen limpio `127.0.0.1:4193` mostró wordmark más grande y centrado, Aldo separado, navegación y control de privacidad visibles. No se repitió en v39 la prueba sin servidor ni se verificó instalación física.

- Corrección en revisión solicitada por el usuario: logo y wordmark centrados, Aldo ~9 % mayor dentro del SVG, marca de la barra 120 → 150 px; Bodoni Moda Black 900 se mantiene. `npm test`: 46/46; prueba del shell: 3/3; `node --check sw.js` y `git diff --check`: exit 0. Chromium en origen limpio `127.0.0.1:4192` mostró la marca ampliada, navegación y control de privacidad visibles. Shell `v38`: 33 entradas, 32 archivos, 518 178 bytes sin comprimir, sin límite fijo. La prueba visual de esta corrección fue en tema claro; la prueba previa de tema oscuro y uso sin conexión corresponde a `v37`.

- Entorno: Linux, Node.js v24.22.3; rama local `implementacion/i02-marca` desde checkpoint I01 `3ab7074`. `npm test`: **46/46**, exit 0. `node --test tests/sw-assets.test.js`: 3/3. `node --check` en `src/startup.js`, `src/dev-server.js`, `sw.js` y `tests/sw-assets.test.js`: exit 0; `git diff --check`: exit 0.
- FontTools verificó Bodoni Moda variable 400–900 y DM Sans 100–1000 en WOFF2; ambas carecen de `₡`, presente en el subconjunto local Noto Sans. Las tres licencias OFL se incluyeron. Los cuatro SVG de logo tienen contornos, sin nodos `<text>`, y conservan la geometría y colores del kit. La prueba estática valida precaché de HTML, CSS, manifest y módulos, además de formato/dimensiones PNG y máscara separada.
- Shell `v37`: 33 entradas (32 archivos más `./`), **512 531 bytes** de archivos sin comprimir. No se aplica máximo fijo. `src/dev-server.js` declara `font/woff2`. No se midieron tiempos de carga ni cuota real de caché.
- Chromium compartido, origen aislado `http://127.0.0.1:4190/`: logo claro visto; se creó fondo sintético «Prueba I02» de CRC 125,50; el tema oscuro mostró la variante Editorial oscura. Tras confirmar `data-sw-state=controlled`, detener el servidor y recargar, siguieron visibles el logo y el fondo con ₡125,50; el tema oscuro persistió. `ss` confirmó que el puerto 4190 ya no escuchaba. No se usaron datos reales.
- Inspección visual de PNG 192 local: el interior negro del icono entregado en el ZIP se corrigió en el derivado mediante `fill="none"` en el SVG del kit; el ZIP quedó intacto. No se ejecutó instalación real de la PWA en un dispositivo ni comprobación en Firefox/iOS; revisión manual pendiente. Detalles de procedencia en `docs/implementacion/REPORTE-I02.md`.
- Rama de revisión: `git push -u origin implementacion/i02-marca` exit 0; `git ls-remote --heads origin main implementacion/i02-marca` confirmó implementación `dd3e55d` en la rama y `main` intacto en `2a16a11`. No se desplegó GitHub Pages ni se aprobó I02.
- Servidor de revisión aislado: `PORT=4191 npm start` respondió en `127.0.0.1:4191`; `curl -I` devolvió 200 para `/` y para el WOFF2 de DM Sans con `Content-Type: font/woff2`. `node --check src/dev-server.js` y `git diff --check`: exit 0. Servidor detenido; no se abrió un navegador en ese origen.

## Integración I01 — 2026-11-30

- Entorno: Linux, Node.js v24.22.3, rama local `implementacion/i01-auditoria`, base `2a16a11`. `origin/main` coincidió con la base al consultar `git ls-remote`.
- `npm test` antes de la edición: 45/45, exit 0. Después de retirar la aserción fija de 500 KB: 45/45, exit 0. `node --check tests/sw-assets.test.js` y `git diff --check`: exit 0.
- `sha256sum -c docs/implementacion/fuentes/SHA256SUMS.txt`: 3/3 OK. ZIP visual: 161 archivos, SHA-256 `ecd36b96833214e1d8bd5fc851fcfd69c65362fa8f1c2294dac24d92be192985`.
- Shell v35: 24 entradas de precaché (23 archivos más `./`); los 23 archivos suman 292 768 bytes sin comprimir. Se conservó la prueba de cierre exacto de importaciones y ausencia de duplicados; la prueba de recursos exige que todos existan y no estén vacíos. No existe máximo fijo de tamaño.
- Demo base: Chromium compartido abrió `http://127.0.0.1:4173/` con Inicio, navegación, estado «Guardado en este dispositivo» y estado vacío para crear fondo. No se añadieron datos. Una captura headless inicial falló y no se usa como evidencia. Offline real, cuota de caché, tiempos de carga y flujos de producto no se probaron en I01; corresponden a las fases pertinentes.

## Iteración local 4D y preparación Cloud — 2026-11-29

- `npm test`: exit 0; 9 archivos pasaron. La nueva prueba de `dailyAvailable` cubre días restantes, céntimos, déficit, fin de período y entero fuera de rango.
- Navegador integrado en origen aislado `http://127.0.0.1:4182/`: se creó límite mensual CRC 100 con inicio 2026-11-29; el detalle mostró CRC 3,33 por día durante 30 días. Se crearon cinco fondos, una cuenta y un ingreso sintéticos; la sugerencia 55/5/10/15/15 mostró vista previa CRC 55/5/10/15/15, se confirmó y los cinco fondos conservaron esos valores tras recarga.
- Vista de 390 px: `document.documentElement.scrollWidth` fue 375 e `innerWidth` 390; sin desbordamiento horizontal. Se cerró la pestaña de prueba y se detuvo el servidor temporal.
- No se ejecutó todavía un entorno Codex Cloud. La conexión GitHub del plugin devolvió acceso admin a `sfreminvillei/saldo`; la terminal local carece de `gh`. La red restringida no resolvió `github.com`, pero `git ls-remote origin HEAD` con permiso de red devolvió `0b266f2`. `GIT_TERMINAL_PROMPT=0 git push --dry-run origin main` con permiso de red falló por falta de credenciales HTTPS (`could not read Username`), sin publicar nada. Esto no verifica los permisos del checkout Cloud.
- Guía 5A: en origen aislado `http://127.0.0.1:4183/#mas` se abrió **Primeros pasos**; la pantalla mostró seis pasos y enlaces navegables. Inspección visual de escritorio; a 390 px, `scrollWidth 375` e `innerWidth 390`. El servidor de prueba se detuvo. El manual en Markdown se revisó como contenido, no se generó PDF.
- Pulido de rendimiento: `node tests/bench-10k.mjs` con 10 000 gastos sintéticos en Node v24.21.0: `validateState` 69 ms, resúmenes de fondo/cuenta/reporte 31 ms y heap utilizado 18 426 624 bytes. Se sustituyó la búsqueda lineal de IDs de líneas por un conjunto. Son tiempos de este entorno, no garantías para todos los dispositivos.
- `npm test` final: exit 0, 10 archivos. `tests/sw-assets.test.js` comprueba el cierre de importaciones del shell y tamaño propio de 292 752 bytes, bajo el presupuesto orientativo de 500 KB. `node --check` de los módulos modificados y `sw.js`: exit 0.
- Offline: primer intento en `127.0.0.1:4185` falló al recargar sin servidor porque `drive-auth.js` aún importaba `drive.js?v=13` mientras el shell precargaba `v14`. Se corrigió la ruta y se añadió el test de cierre de importaciones. En origen nuevo `127.0.0.1:4186`, `data-sw-state=controlled`; tras detener el servidor, la recarga abrió el tutorial completo offline.
- Un primer intento de Firefox headless falló con `Could not find profile folder`; otro informó que Firefox ya estaba ejecutándose. Más tarde, Firefox 161 con WebDriver y perfil aislado en `work/` abrió `http://127.0.0.1:4188/#inicio`, mostró «Guardado en este dispositivo», creó un fondo sintético de CRC 100,00 y lo conservó tras recarga. A 500 px, `scrollWidth === clientWidth`. No se cerró ni modificó el perfil del usuario. Esta prueba focalizada no cubre todos los flujos Firefox; móvil físico, WCAG completa, cuota llena y Drive real siguen pendientes.
- `netlify.toml`: validado con `python3`/`tomllib`; publica `.` sin build y añade cabeceras básicas. No se desplegó ni se verificó una URL Netlify.
- Responsive de guía y barra inferior en navegador integrado, origen `127.0.0.1:4187`: a 320 px había desbordamiento horizontal (`scrollWidth 320`, `clientWidth 305`). Se quitó el ancho mínimo del `body` y se acortó solo la etiqueta visual móvil «Movim.» conservando `aria-label="Movimientos"`. Repetición final a 320/390/768/1440 px: `scrollWidth === clientWidth` (305/375/753/1425). Se inspeccionó la guía en tema oscuro y se comprobó que Tab enfoca el primer enlace de la navegación. No equivale a auditoría WCAG completa.
- Actualización con datos sintéticos existentes: `127.0.0.1:4182` contenía cinco fondos repartidos con la versión anterior. Abrió `app.js?v=25` y CSS `v17`, mostró 55/5/10/15/15; tras detener el servidor y recargar, los cinco fondos conservaron esos valores. No se tocó el origen del usuario.
- Último control local: `npm test` exit 0, 10 archivos; `node tests/bench-10k.mjs` exit 0, 10 000 movimientos, validación 86 ms, resúmenes 51 ms, heap 18 373 320 bytes; `git diff --check` exit 0. La variación del benchmark entre corridas es esperable y no se usa como garantía de rendimiento.
- Borrado local en Firefox 161, perfil aislado con el fondo sintético anterior: se abrió Más → Borrar datos locales…, se escribió `BORRAR`, el estado pasó a «Datos locales borrados; SALDO está vacío». Tras recargar, volvió a mostrarse el estado vacío, el fondo no apareció y el guardado indicó «Guardado en este dispositivo». Se usó solo el origen de prueba `127.0.0.1:4188`.
- Firefox offline: tras detener el servidor del puerto 4188, WebDriver abrió de nuevo `http://127.0.0.1:4188/#inicio` con el mismo perfil aislado. La pantalla de Inicio cargó y mostró «Guardado en este dispositivo». `ss -ltn '( sport = :4188 )'` confirmó que no había proceso escuchando en ese puerto. El atributo del service worker aún decía `registering` al medir, por lo que la prueba confirma apertura desde recursos locales del navegador, pero no todos los estados de actualización del worker.

Fecha: 2026-11-29. Entorno: Linux, Node.js v24.21.0, navegador integrado de Codex en `http://localhost:4173`. Datos sintéticos; sin finanzas personales.

## Automatizadas

- `npm test`: exit 0; archivo `tests/domain.test.js` pasó. El runner del entorno muestra el archivo como una prueba.
- `node tests/domain.test.js`: exit 0; siete subpruebas pasaron: parseo/formato seguro, fechas, ejemplo maestro, devoluciones vinculadas, edición/eliminación, cero y monedas separadas, IDs y color inválidos.
- `node --check src/app.js` y `node --check src/domain/ledger.js`: exit 0.

## Navegador real

- Creación de fondo CRC 100000 y recarga: el fondo y su monto permanecieron en IndexedDB.
- Ejemplo del plan: gasto 30000, aporte 20000, devolución vinculada 5000 y retiro 10000: asignado 110000, bruto 30000, devolución 5000, neto 25000, disponible 85000, consumo 22.73 % en pantalla.
- Gasto adicional 100000: déficit −15000 y 113.64 % en pantalla. Edición a 90000 recalculó el disponible a −5000. Eliminación confirmada devolvió el disponible a 85000.
- Segundo fondo USD 25: inicio mostró CRC y USD separados. Categoría simple creada; búsqueda por «Compra» mostró el gasto correspondiente. El filtro de devoluciones mostró solo la devolución; combinado con el fondo USD mostró estado vacío.
- Viewports CSS efectivos 320, 390, 768 y 1440 px: `document.documentElement.scrollWidth === innerWidth` en los cuatro; navegación inferior visible en 320/390 y sidebar en 768/1440. Inspección visual del inicio móvil y del estado vacío de escritorio.
- Icono de fondo editado en navegador y SVG presente tras guardar.

## Fase 1B — automatizadas

- `npm test`: exit 0; 2 archivos y 0 fallos. `node tests/domain.test.js`: 7 subpruebas pasan. `node tests/backup.test.js`: 4 subpruebas pasan (JSON roundtrip, rechazo de archivo corrupto/versión desconocida/referencia rota, migración pura v1→v2, neutralización de fórmulas CSV).
- `node --check src/app.js`, `node --check src/data/repository.js` y `node --check sw.js`: exit 0.
- Recursos propios del shell, sin pruebas ni documentación: 106023 bytes sin comprimir, por debajo del presupuesto orientativo de 500 KB.

## Fase 1B — navegador real

- Base 1A existente actualizada a IndexedDB v2 conservando dos fondos y saldos. La primera apertura con una pestaña antigua bloqueó la actualización; al recargarla se liberó la conexión y la migración terminó.
- Modo manual: categoría creada como borrador, recuperada en una nueva pestaña y confirmada con **Guardar ahora**. Otra pestaña mostró aviso de conflicto y ofreció exportar el borrador.
- Descarga de JSON confirmado y CSV verificada por archivos creados (`3979` y `567` bytes). Importación del JSON con vista previa de 2 fondos, 2 movimientos y 2 eventos de asignación; reemplazo confirmado. **Deshacer último cambio** restauró la preferencia anterior.
- Tema oscuro y acento azul inspeccionados visualmente. El selector de archivo local se abrió y la app mostró handle vinculado; no se comprobó de manera independiente la ruta final del archivo escogido. Al guardar sin permiso de escritura vigente, el estado secundario indicó permiso pendiente y el commit local siguió funcionando.
- Offline: se detuvo el proceso del servidor (salida 130), se recargó la app desde el service worker, se cambió el acento a Terracota, y otra recarga sin servidor conservó la preferencia. Luego se reinició el servidor y respondió HTTP 200.
- Versión final del service worker activada; la página cargó con CSP restrictiva y sin errores de consola en la comprobación final. `npm test` volvió a pasar tras el ajuste.

## Pendiente o no verificado

- No se verificó Firefox ni dispositivo móvil físico. Tampoco se midieron contraste WCAG, zoom 200 %, teclado completo o rendimiento con 10k movimientos; quedan para el pulido de fase 5.
- No se forzó cuota llena ni abort de IndexedDB. Tampoco se verificó la escritura final de un archivo local elegido mediante selector, la instalación PWA, Firefox o dispositivo móvil físico.
- JSON/CSV no están cifrados. Borrar datos del sitio aún puede eliminar el almacenamiento local; conservar un JSON externo.

## Corrección de apertura en Firefox — 2026-11-29

- La captura del usuario muestra `index.html` abierto mediante `file://` y la pantalla detenida en «Cargando…». Se agregó un mensaje de ayuda en el HTML que permanece visible cuando el módulo no arranca y un script clásico que cambia el estado a «Abrí SALDO desde localhost» en ese protocolo. Se agregó `iniciar-saldo.sh` para abrir el servidor local y Firefox.
- `bash -n iniciar-saldo.sh`, `node --check src/startup.js`, `node --check sw.js` y `npm test`: exit 0. El servidor respondió HTTP 200 y el navegador integrado cargó SALDO desde `localhost` con datos existentes.
- Falta comprobar la interfaz en Firefox real. El navegador de prueba automatizado bloqueó el acceso a `file://`, así que no se presenta esa comprobación como ejecutada.

## Fase 2A — 2026-11-29

- `npm test`: exit 0; 3 archivos, 15 subpruebas. `tests/phase2a.test.js` verifica saldos de cuentas separados de asignaciones, ingresos y ajustes, conservación de transferencias, edición/eliminación atómica, rechazo de monedas distintas/asignación negativa, ejemplo Walmart de cuatro líneas, cargo único a cuenta, devolución parcial por línea, CSV y JSON roundtrip. `tests/backup.test.js` cubre migración v1 y v2 a v3.
- `node --check src/app.js`, `src/domain/ledger.js` y `src/data/repository.js`: exit 0. No se instalaron dependencias.
- Repetición final: `npm test`, `node --check src/app.js` y `node --check sw.js`: exit 0. Recursos propios del shell medidos con `du -cb`: 136402 bytes sin comprimir.
- Navegador integrado con origen aislado `127.0.0.1:4173`: creación de cuenta CRC 100000; ingreso 2500 elevó saldo a 102500; compra dividida en dos líneas de 100 y 50 mostró total 150 y un único cargo de 150; saldo 102350 después de guardar y recargar. Transferencia de 350 a segunda cuenta: origen 102000 y destino 350. Devolución de 20 vinculada a la línea de 50 elevó el saldo origen a 102020. Inspección visual del inicio de escritorio con cuenta visible.
- En `localhost:4173`, la base anterior con dos fondos y movimientos abrió con el nuevo código y mostró los mismos importes tras migrar a esquema v3. Se versionaron las rutas de los módulos para evitar que la caché antigua combine código de v2 con datos v3.
- El usuario confirmó que Firefox carga la aplicación mediante el acceso directo a `localhost`; no se ejecutó una prueba automatizada en Firefox. No se ha ejecutado aún una prueba offline de la caché v10 ni pruebas en móvil físico. La prueba de navegador 2A no recorrió transferencia entre fondos desde la interfaz; sus reglas se verificaron con pruebas de dominio.

## Fase 2B — 2026-11-29

- `npm test`: exit 0; pasan los 4 archivos (`domain`, `backup`, `phase2a`, `phase2b`). `node tests/phase2b.test.js`: 7 subpruebas pasan. Cubren ancla 31/año bisiesto/fin exclusivo, rollover y déficit, corrección histórica, cambio futuro de regla, filtros congelados, categorías anidadas sin ciclos, límites solapados, devolución por fecha efectiva, inicio futuro, migración pura v3→v4, reportes sin duplicación, distribución que suma 100 % y proyección sin datos suficientes.
- `node --check` en `src/app.js`, `src/domain/budgets.js`, `src/domain/reports.js` y `sw.js`: exit 0.
- Navegador integrado en origen aislado `127.0.0.1:4173` con datos sintéticos previos de 2A: se activó modo avanzado, se creó categoría «Comida test», se creó límite mensual CRC 500 filtrado por esa categoría y se comprobó su período/detalle. Tras recarga, el límite siguió visible. El editor de corrección histórica mostró vista previa de impacto; se canceló sin alterar la base.
- Estadísticas en navegador: para noviembre sintético, bruto CRC 150, devolución CRC 20, neto CRC 130, distribución 100.0 % sin categoría y tendencia de seis meses. Proyección omitida por datos insuficientes, con motivo visible.
- Responsive: en vista móvil de 390 y 320, la navegación inferior apareció y `document.documentElement.scrollWidth <= innerWidth`. Se corrigió la cuadrícula de estadísticas del detalle tras inspección visual.
- Se reprodujo un error de arranque porque el service worker anterior servía `reports.js` en caché sin un export nuevo. Se versionaron todas las importaciones afectadas; la recarga posterior mostró estadísticas y datos persistidos. El mensaje de consola del intento fallido permaneció en el historial de logs, pero la carga posterior funcionó.
- No se probó desconexión real con la caché v15, Firefox automatizado, móvil físico, escritura de archivo vinculado, cuota llena de IndexedDB, ni auditoría completa de accesibilidad. La migración v3→v4 se verificó con fixture, no con datos reales del usuario en esta fase.

## Fase 3 — 2026-11-29

- `npm test`: exit 0; 5 archivos pasan. `tests/phase3.test.js` usa **mocks**, no Google real: respaldo determinista, relaciones de snapshots, validación de client ID, lista paginada, carga resumable, descarga íntegra, huella alterada, HTTP 401/503, cancelación de popup, scope denegado, token en memoria y cierre de sesión.
- `node --check` en `src/app.js`, `src/data/drive.js`, `src/data/drive-auth.js`, `src/data/repository.js` y `sw.js`: exit 0. Después del último ajuste de CSP/referrer y shell v18, `npm test` y `node --check` de app/SW volvieron a pasar (5 archivos). La recarga del navegador con shell v17 mostró las 2 versiones pendientes y no registró errores de consola; el ajuste final de referrer/shell v18 no se volvió a probar visualmente.
- Navegador integrado con origen aislado `127.0.0.1:4174`, servido por HTTP local temporal: se abrió `Más` sin datos previos, se guardó un client ID sintético y se activó la cola. Al crear un fondo confirmado, la pantalla mostró **1 versión pendiente**. En modo manual se creó una categoría como borrador y la cuenta siguió en 1; al pulsar **Guardar ahora** pasó a **2 versiones pendientes**. Una recarga mantuvo ambas. Se inspeccionó visualmente la tarjeta en escritorio y a 390 px.
- Este navegador no se conectó a Google; el client ID sintético no autoriza nada. No se verificaron subida, descarga, reconexión, divergencia ni restauración entre dispositivos con Drive real. Tampoco se simuló `navigator.onLine=false` en el navegador ni se probó Firefox real o móvil físico. La lógica de transporte y OAuth sí se verificó con mocks; la cola local se verificó en navegador real.
- El usuario puede completar el gate externo con `docs/DRIVE_SETUP.md` y una cuenta de prueba propia. La app no contiene client secret ni token persistido. La opción local continúa funcionando sin activar Drive.

## Fase 4A — 2026-11-29

- `npm test`: 6 archivos pasan, incluidos 5 casos en `tests/phase4a.test.js`. Cubren meta vinculada sin doble asignación, aportes independientes y rechazo de saldo negativo, deuda parcial con efecto opcional en cuenta y exclusión del reporte de consumo, rechazo de sobrepago, recurrencia mensual anclada en 31, edición/salto/confirmación idempotente, historial confirmado inmutable, edición futura, JSON roundtrip, CSV de deuda y migración pura v4→v5.
- `node --check` en `src/app.js`, `src/domain/plans.js`, `src/domain/ledger.js`, `src/data/backup.js` y `sw.js`: exit 0.
- Navegador integrado en origen aislado `127.0.0.1:4175` con datos sintéticos: creó meta de CRC 50 000, añadió aporte de CRC 12 500 y comprobó 25 % antes y después de recargar. Creó deuda de CRC 30 000, registró pago parcial sin cuenta de CRC 10 000 y comprobó restante CRC 20 000. Creó fondo de CRC 10 000; el formulario recurrente rechazó un gasto sin cuenta ni fondo; luego creó gasto mensual de CRC 3 000 vinculado al fondo y mostró dos vencimientos pendientes sin afectar saldo.
- El controlador del navegador de prueba se bloqueó al abrir el diálogo nativo de confirmación. Se reemplazó por un diálogo propio que muestra importe, destino y fecha efectiva. Con la versión nueva se confirmó otro vencimiento de CRC 3 000 y, después de recargar, el fondo mostró CRC 4 000 disponibles y CRC 6 000 de gasto total sobre CRC 10 000 asignados. La prueba no ejecutó edición/salto de vencimiento en UI, pago de deuda con cuenta en UI, migración real de datos del usuario ni uso offline de la nueva caché.
- Diseño inspeccionado en escritorio y a 390 px. En móvil `document.documentElement.scrollWidth` fue 375 con viewport 390, sin desbordamiento horizontal. La navegación inferior y tarjetas permanecieron visibles. Se corrigió el desplazamiento al navegar entre rutas.
- Verificación final: `npm test` (6 archivos) y `node --check` de app, planes, ledger, backup y SW: exit 0. Los 22 recursos del precache existen; tamaño conjunto 253 167 bytes sin comprimir. El servidor temporal `127.0.0.1:4175` se detuvo tras las pruebas.
- Drive real sigue sin verificarse por falta de OAuth configurado. No se probó Firefox automatizado, móvil físico ni despliegue Netlify. El origen de prueba `4175` contiene datos sintéticos y no se debe considerar limpio para futuras pruebas.

## Fase 4B — 2026-11-29

- `npm test`: 8 archivos pasan. `tests/phase4b.test.js` cubre porcentajes exactos en puntos básicos, reparto de restos, rechazo de importes menores que el número de destinos, asignaciones a fondo/meta sin duplicar el ingreso real, persistencia en JSON, bloqueo de edición/eliminación vinculada, reversión, fallo por asignación negativa, rechazo de moneda/destino duplicado y migración pura v5→v6. `tests/reset.test.js` usa una base simulada para comprobar vaciado de los cinco stores y rechazo atómico ante revisión o conjunto obsoleto.
- `node --check` en app, distribución, ledger, repositorio, service worker y test de borrado: exit 0. Los 21 recursos del precache existen; CSS `v12`, shell `v24`.
- Navegador integrado en origen aislado `127.0.0.1:4176`: creó cuenta y fondo CRC con saldo inicial 0, registró ingreso sintético de ₡10 001 y lo distribuyó 100 % al fondo. La vista del fondo mostró ₡10 001; la distribución siguió activa tras recargar. Al revertir, el fondo volvió a ₡0. La cuenta mostró ₡10 001 antes del reparto; el dominio confirma que reparto y reversión no lo cambian.
- El diálogo de borrado mostró claramente el alcance y exigió `BORRAR` exacto. Se intentó `borrar` y apareció el error sin cerrar el diálogo ni borrar datos. No se ejecutó el borrado irreversible desde la interfaz; la ruta de repositorio sí se probó con base simulada, no con IndexedDB real.
- Inspección visual a 390 px: se detectó y corrigió un botón recortado dentro del diálogo. Repetición: ancho del formulario y `scrollWidth` iguales (337 px), página 375 px para viewport de 390; ambos botones completos. No se probó Firefox automatizado, móvil físico, Drive real ni uso offline de la caché v24.

## Fase 4C — 2026-11-29

- `npm test`: 9 archivos pasan. `tests/phase4c.test.js` cubre CSV con BOM, separador `;`, comillas escapadas, fecha local, importe con signo y coma decimal, detección de duplicados, lote único, rechazo de fila o moneda inválida sin mutar el estado y búsqueda de entidades/movimientos sin acentos. `node --check` en app, importador CSV, búsqueda, ledger y service worker: exit 0.
- Navegador integrado con origen aislado `127.0.0.1:4177`: creó cuenta Banco CSV, comprobó Planificación en el sidebar y «Cantidad» en el formulario de gasto. Importó un CSV sintético de tres filas: vista previa indicó un posible duplicado y dos movimientos por importar; tras confirmar aparecieron gasto CRC 25,50 e ingreso CRC 100, una sola vez. Recargó y buscó «compra» en la búsqueda universal; encontró el gasto persistido.
- En móvil de 390 px, la búsqueda no desbordó (`scrollWidth` 390). Las etiquetas iniciales de Presupuestos/Planificación se juntaban; se abreviaron a «Fondos» y «Planes» en la barra inferior manteniendo nombres accesibles completos. La nueva captura mostró cinco accesos separados. No se probó un móvil físico ni Firefox automatizado.
- El CSV admite ingresos/gastos simples en una cuenta seleccionada; no reconstruye transferencias, devoluciones, compras divididas, metas o deudas. Para copia completa sigue siendo necesario JSON. La detección de duplicados es conservadora y permite incluir movimientos legítimos repetidos desmarcando la opción.
- Se añadió fase 5A al documento maestro: tutorial breve en la app y manual completo en texto/Markdown como base para futuro PDF institucional. Se redactarán al cerrar las funciones pendientes, con ejemplos y límites verificados; no se generó un PDF en esta fase.
- Prueba offline adicional: dos recargas iniciales sin servidor quedaron en «Cargando…» tras detenerlo sin confirmar que el service worker controlara la página. Se hizo una instalación limpia en `localhost:4179`, se esperó el estado `controlled`, se detuvo el servidor y la recarga abrió SALDO. Se creó un fondo sintético de CRC 12 sin conexión y otra recarga sin servidor conservó su saldo. Shell final `v29`; 23 recursos de precache presentes, 286 061 bytes sin comprimir. La instalación usa `cache: reload` para solicitar recursos frescos.

## Fase 4D parcial y preparación de primera versión web — 2026-11-29

- `npm test`: 9 archivos pasan; `node --check` de `src/app.js`, `sw.js` y `src/startup.js`: exit 0. Sin dependencias nuevas.
- Navegador integrado en origen aislado `127.0.0.1:4180`: se creó un fondo sintético CRC 125,50; inicio mostró la cantidad, el botón del sidebar la cambió por `••••` en el total y la tarjeta, y Más mostró el control inverso y la explicación de sus límites. Tras recargar, el control volvió a «Ocultar cantidades»; los datos permanecieron. A 390 px, el botón de Más fue accesible y no hubo desbordamiento horizontal (`scrollWidth` 375 con viewport 390). Se inspeccionó visualmente escritorio y móvil.
- La privacidad visual enmascara solo los importes presentados por `money()`. Los campos de edición pueden mostrar el valor; porcentajes y gráficos permanecen. No cifra datos ni exportaciones. No se comprobó Firefox automatizado ni teléfono físico.
- Se preparó la raíz para GitHub Pages con `.nojekyll`, instrucciones de traslado JSON y versión `0.9.0`. Tras iniciar sesión en GitHub, se creó `sfreminvillei/saldo` como repositorio público. Se subieron los 45 archivos a `main` mediante blobs/árbol/commit de GitHub; las 45 SHA de blobs y el árbol remoto coincidieron con el índice Git local. Se habilitó Pages desde `main` y `/ (root)`; la configuración indicó «Your site is live» y `https://sfreminvillei.github.io/saldo/` abrió SALDO con navegación, estado de guardado y controles, sin usar datos de prueba en ese origen.
- En un segundo origen aislado `127.0.0.1:4181/saldo/`, la app cargó desde una subruta como la de GitHub Pages; el manifiesto y el módulo principal resolvieron bajo `/saldo/`. Se esperó `data-sw-state="controlled"`, se detuvo el servidor y la recarga volvió a abrir SALDO desde caché. Este resultado prueba el empaquetado local, no la publicación pública.

## I03 — intento de previsualización (01/12/2026)

- Tras subir I03 a `sfreminvillei/Sanident:saldo/i03-preview`, se repitió `npm test`: 49/49. La rama original `Sanident/main` permaneció en `9a171fd` y `saldo/main` en `2a16a11`.
- La ejecución de Actions `46692074949` en `deploy/sanident-pages` llegó a `actions/configure-pages@v5` y falló al intentar crear el sitio: `Resource not accessible by integration`. No se verificó URL pública de Pages. Pendiente habilitar Pages con permisos de administración y comprobar el despliegue.

## I04A — navegación e Inicio (01/12/2026)

- El usuario renombró Sanident a `sfreminvillei/saldo-preview`, configuró publicación por rama y revisó las cuatro apariencias de I03. Aprobó seguir; señaló que el signo de colones aún no le convence. El acceso de este entorno a `github.io` falló con `ERR_TUNNEL_CONNECTION_FAILED`; no se afirma verificación remota propia.
- `npm test`: 49/49; `node --check src/app.js`, `node --check sw.js` y `git diff --check`: correctos. Benchmark existente 10k: validación 61 ms, resúmenes 26 ms.
- Chromium aislado en `127.0.0.1:4195`: a 320/390/768/1440 px, Inicio y Planificación sin desbordamiento ni errores JS; Registrar abrió el diálogo de gasto y Más abrió Planificación. Capturas de 390 y 1440 px inspeccionadas. En el mismo origen, fondo sintético ₡100 y gasto ₡25 dieron ₡75 en Inicio; anillo ₡25 brutos y serie de siete días; recarga conservó ₡75; privacidad ocultó los gráficos.
- Origen aislado `127.0.0.1:4196`: tras control del SW v42, `#registrar` reabrió sin servidor. Shell: 34 archivos, 531 833 bytes sin comprimir. Pendientes teléfono físico, teclado, zoom 200 % y revisión de la demo pública.

## I04B — fondos, movimientos, Más y formularios (01/12/2026)

- El usuario revisó I04A en teléfono, la aprobó para avanzar e informó que Fecha sobresalía del ancho de los demás campos en el formulario de gasto. Se corrigió en I04B sin quitar el selector nativo ni modificar datos.
- `npm test`: 49/49; sintaxis de `src/app.js`, `sw.js` y diff correctos. Shell v43: 34 archivos, 534 503 bytes sin comprimir.
- Chromium aislado en `127.0.0.1:4197` a 320/390/768/1440 px: bordes izquierdos y derechos de Fecha y Cantidad coincidieron con diferencia menor de 1 px; Más no desbordó. Se inspeccionaron capturas de formulario claro y Horizonte oscuro, Más y Movimientos a 390 px. Safari físico queda pendiente de revisión manual.
- En el mismo origen sintético, fondo ₡100 y gasto ₡25 asignado dejaron ₡75; edición del gasto a ₡20 dejó ₡80; cancelar otra edición y recargar conservó ₡80. Ocultar cantidades enmascaró el importe de Movimientos. Cuentas, Planes, Búsqueda, Distribución y Guía abrieron sin errores JS.
- En origen aislado `127.0.0.1:4198`, SW v43 controló la página y Registrar y el formulario reabrieron tras detener el servidor.

### Corrección I04B tras revisión en iPhone

- `npm test`: 49/49; sintaxis de `src/app.js` y `sw.js`, y `git diff --check`: correctos. Shell v44: 34 archivos, 535 559 bytes sin comprimir.
- Chromium aislado 4199: Fecha y Cantidad con el mismo borde exterior a 320/390/768/1024/1440 px y alto de 47 px; sin desbordamiento ni errores JS. Barra superior en una fila a 701/768/844/1000/1024 px.
- Fondo y gasto sintéticos ₡20 sin categoría: el gráfico mostró total ₡20 y fila «Sin categoría · ₡20 · 100,0 %». Ocultar cantidades desde Más ocultó los gráficos. En origen aislado 4200, SW v44 controló y permitió recargar y abrir el formulario sin conexión. Safari físico pendiente.

### Segunda corrección I04B

- `npm test`: 49/49; `node --check` de app y SW, `git diff --check`: correctos. Se añadió prueba de formato `CRC` manteniendo las otras comprobaciones monetarias.
- Chromium 4201 a 390/701/844/1024/1440 px: navegación lateral, Aldo oficial y privacidad; sin desbordamiento ni errores JS. Fondo y gasto sintéticos CRC 12,50 sin categoría: total visible en el anillo y desglose; privacidad lateral ocultó los gráficos. Un gasto sin fondo ni cuenta fue rechazado por validación existente. Logo vertical al final de Más. SW v45 reabrió Inicio y Más sin conexión. Shell: 39 recursos, 540 081 bytes sin comprimir. Safari físico pendiente.

### Tercera corrección I04B

- `npm test`: 49/49; sintaxis JS y `git diff --check`: correctos. Chromium 4202/4203 a 390/701/844/1024/1440 px sin desbordamiento; botones de Registrar sin corte y acciones de categoría contenidas a 844 px.
- Fondo CRC 30.000 y gasto CRC 3.000 sin categoría: anillo 10 % de la asignación, desglose de categoría 100 %, cifra central en dos líneas. Marca con eslogan a la izquierda al final de Más, sin símbolo lateral. SW v46 permitió recarga offline de Inicio y Más. Shell: 35 recursos/539 787 bytes sin comprimir. Safari físico pendiente.

### Cuarta corrección I04B

- `npm test`: 49/49; sintaxis JS y `git diff --check`: correctos. Chromium 4204 a 390/844/1440 px: barra lateral fija tras scroll, contenido en segunda columna, ojo accesible en barra y tarjeta móvil con cambio de estado, marca y eslogan a la derecha; sin desbordamiento. Capturas inspeccionadas. SW v47 reabrió Más sin conexión. Shell: 35 recursos/541 674 bytes. Safari físico pendiente.

## I05 — Iconografía y ajustes horizontales (01/12/2026)

- `npm test`: 50/50; `node --check src/app.js`, `node --check sw.js`, `git diff --check`: correctos. Los 60 SVG del kit coinciden byte a byte con la referencia; test nuevo exige los 15 diseños en cuatro temas dentro del shell.
- Chromium aislado 4205 a 390/701/768/844/1024/1440 px: selectores de Movimientos y botones de Más sin desbordamiento. Las cuatro variantes de iconos cargaron; capturas de Movimientos/Más a 844 px inspeccionadas. Crédito visible. SW v48 reabrió Más sin conexión. Shell: 95 recursos/570 030 bytes sin comprimir. Revisión física pendiente.

## I06 — Aldo y retoques (02/12/2026)

- `npm test`: 50/50; `node --check` de app, Aldo y SW, `git diff --check`: correctos. Chromium 4206: estado original, privacidad y confirmación tras fondo sintético; retorno, navegación y movimiento reducido. 320/390/768/844/1440 px sin desbordamiento. SW v49 reabrió Aldo en Más sin conexión. Shell: 96 recursos/575 529 bytes sin comprimir. Safari físico pendiente.

## I07 — Ilustraciones (02/12/2026)

- `npm test`: 51/51, incluida prueba nueva para los ocho WebP precargados; sintaxis de app/SW y `git diff --check` correctos. Los ocho WebP coinciden byte a byte con el kit corregido.
- Chromium 4208 a 390/844/1440 px: Más, Guía y Planificación sin desbordamiento ni errores JS; imágenes adaptativas decodificadas. Captura de Más a 1440 inspeccionada.
- SW v50 controló el origen; Guía reabrió offline con variantes 480 a DPR 1 y originales a DPR 2. Shell: 104 recursos/1 262 092 bytes sin comprimir. Safari/Android físicos y cuota llena quedan pendientes de comprobación manual.

## EXT-A — Expansión editorial (02/12/2026)

- `npm test`: 51/51; `git diff --check`: correcto. Código, interfaz y SW sin cambios.
- Las tres partes 7z subidas abrieron y pasaron `7za t`; ZIP interno pasó `unzip -t`. `sha256sum -c`: 54/54. Diez obras nuevas (30 WebP) y ocho referencias v1; estas últimas idénticas a los assets aprobados. 24 WebP necesarios preparados y comparados byte a byte. Galería inspeccionada. EXT-A EN_REVISION; offline y visual integrado corresponden a EXT-B/C/D.

## EXT-B — Ilustraciones en Más (02/12/2026)

- `npm test`: 52/52; sintaxis de app, SW y test, y `git diff --check`: correctos. Test nuevo exige las 24 variantes WebP de expansión en el shell; cierre de módulos y demás pruebas conservadas.
- Chromium aislado `127.0.0.1:4209/#mas` a 390/844/1440 px: 12 imágenes visibles decodificadas, 17 botones presentes, sin desbordamiento horizontal ni errores JS. Captura a 844 px inspeccionada.
- Con SW v51 controlando y red desactivada, Más recargó con 12 imágenes decodificadas a DPR 2. Shell: 128 recursos / 6 576 058 bytes sin comprimir. Logo oficial Drive no descargable desde `www.gstatic.com` en este entorno; no se usó sustituto. Safari/Android físicos y prueba integral quedan pendientes.

## EXT-C — Guía y Planificación (02/12/2026)

- `npm test`: 52/52; sintaxis de app/SW y diff correctos. Chromium `127.0.0.1:4210` a 390/844/1440 px: Guía con ocho imágenes (cabecera, seis pasos y brújula), Planificación con una, Movimientos sin imagen añadida; todas decodificadas y sin desbordamiento ni errores JS. Captura de Planificación a 1440 px inspeccionada.
- SW v52 controló el origen; Guía (ocho imágenes) y Planificación (una) reabrieron offline a DPR 2. Safari/Android físicos, cuatro temas y revisión integral quedan para EXT-D.

## EXT-D — Validación integral de expansión (02/12/2026)

- Chromium aislado `127.0.0.1:4211`: cuatro apariencias oficiales × cinco anchos (320/390/768/1024/1440) × cuatro rutas (Más, Guía, Planificación, Movimientos). Imágenes decodificadas, alt presente, sin desbordamiento ni errores JS. El botón de privacidad pasó a `aria-pressed=true` en las cuatro apariencias.
- Con SW v52 controlando y DPR 2: Más, Guía y Planificación recargaron offline con 12/8/1 imágenes respectivamente, sin roturas. Medidas indicativas en Chromium aislado: primera carga de Más 1062 ms (incluye instalación y decodificación), repetida 16 ms; offline Más 16 ms, Guía 124 ms, Planificación 31 ms. No son mediciones de un teléfono físico.
- `npm test`: 52/52; `git diff --check` correcto. Shell sin cambios respecto a EXT-C: 128 recursos y 6 576 058 bytes sin comprimir; sin límite fijo. Safari/Android físicos y revisión humana pendientes.

### Corrección EXT-D (02/12/2026)

- `npm test`: 52/52; sintaxis de app/SW y diff correctos. Shell v53: 131 recursos, 7 111 130 bytes sin comprimir, excluida la entrada raíz.
- Chromium en cuatro apariencias y anchos 320/390/844/1440: Guía, Más e Inicio sin desbordamiento ni errores JS; cuadrícula y siete fechas del gráfico verificadas con gasto sintético, incluida la fecha e importe del pico. Privacidad oculta el gráfico.
- SW controlando, DPR 2 y red desactivada: Guía (7 imágenes) y Más (11) recargaron con imágenes decodificadas. Tarjeta unificada de respaldo y gráfico inspeccionados visualmente. Safari/Android físicos pendientes.
- El usuario aprobó EXT-D tras la revisión física el 02/12/2026; solicitó referencias monetarias en el eje Y del gráfico para una fase posterior autorizada. Los datos y pruebas del checkpoint `3822853` no se modificaron.

## Cierre I07 — eje Y de Gasto diario (02/12/2026)

- Las ilustraciones oficiales no cambiaron. `npm test`: 52/52; sintaxis de app/SW y diff correctos. Shell v54: 131 recursos / 7 112 117 bytes sin comprimir, excluida la entrada raíz; +987 bytes frente a v53.
- Chromium aislado con fondo y gasto sintéticos: eje Y con 0, mitad y máximo, siete fechas visibles, incluido el último día completo, a 320/390/844/1440 px. Sin desbordamiento ni errores JavaScript. Privacidad ocultó el gráfico y sus importes.
- SW controlando y red desactivada: Inicio recargó con referencias del eje Y y datos sintéticos conservados. Navegación indicativa en Chromium aislado: primera 384 ms, repetida 163 ms, offline 145 ms. Safari/Android físicos pendientes.

## I08A — Brújula educativa (02/12/2026)

- `npm test` 57/57; sintaxis de los módulos nuevos, app y SW, y diff correctos. Siete modelos cotejados con el HTML original; cálculos de reserva, patrimonio y proyección con fixtures. Shell v55: 133 recursos / 7 150 795 bytes sin comprimir, excluida la entrada raíz.
- Chromium aislado, cinco secciones a 320/390/844/1440 px sin desbordamiento ni errores JS; cuatro apariencias aplicadas desde Más y Brújula comprobada en móvil. Edición de porcentajes, cambio de modelo, exportación e importación JSON, privacidad visual y caso de almacenamiento local inválido verificados. Snapshot de IndexedDB de SALDO idéntico antes/después.
- SW controlando y red desactivada: Brújula reabrió con escenario y pestañas, ilustración oficial decodificada. Navegación indicativa: primera 421 ms, repetida 133 ms, offline 123 ms. Android/Safari físicos pendientes.

### Corrección de I08A tras revisión del usuario

- Inicio y Aprender unidos, con ilustración aprobada y sin cifras simuladas en portada. Distribución muestra un anillo con segmentos del mismo color que su leyenda; las cifras de ejemplo permanecen en Distribución y Autonomía. La pestaña Aprender de escenarios guardados migra a Inicio y conserva valores.
- `npm test` **58/58**, `node --check` en UI, dominio, app y SW, y `git diff --check` correctos. Chromium aislado: cuatro pestañas sin desbordamiento a 320/390/844/1440 px; siete métodos con colores distintos, anillo legible en cuatro apariencias, dos CTA horizontales, imagen a la derecha en escritorio. Recarga offline controlada por SW sin errores JS.
- Shell v56: **132 recursos / 7 152 184 bytes** excluida la raíz; +1 389 bytes respecto a v55. Navegación indicativa aislada: primera **466 ms**, repetida **143 ms**, offline **153 ms**. Android/Safari físicos pendientes; resultados de navegación de ejecuciones distintas no son comparación controlada.

## I08B — Conversión de Brújula a destinos (03/12/2026)

- `npm test` **59/59**. Nueva prueba de creación de fondos vacíos, fallo sin mutar datos, respaldo, redondeo, distribución única, duplicados y reversión. Sintaxis de JS modificado y `git diff --check` correctos.
- Chromium aislado: vista previa y creación de cinco fondos en una revisión, dos metas independientes en otra, sin movimiento financiero automático. Con ingreso sintético de 10001 unidades menores, la plantilla de Brújula rellenó 55/5/10/15/15 y `distribution.apply` asignó exactamente 10001 una vez. Cancelación sin destino, modo manual con borrador pendiente, anchos 320/390/844/1440 sin desbordamiento, recarga offline controlada por SW.
- Shell v57: **132 recursos / 7 158 284 bytes** excluida la raíz; +6100 bytes frente a v56. Navegación indicativa aislada: 259 ms primera, 110 ms repetida, 137 ms offline. Android/Safari físicos pendientes.

## I09A — Recuperación y eliminación segura (03/12/2026)

- `npm test` **61/61**: eliminación de entidades sin uso, bloqueo con saldo o vínculos, respaldo íntegro y rechazo de respaldo corrupto. Sintaxis JS y cierre de importaciones/caché comprobados.
- Chromium aislado: fondo sintético eliminado; JSON inválido rechazado; importación de cinco fondos y «Restaurar copia previa» devolvió el conjunto anterior de cuatro. Sin desbordamiento en Más a 320/390/844/1440 px; resumen de cuatro estados visible. SW controló recarga offline.
- Shell v58: **132 recursos / 7 162 593 bytes**, excluida raíz; +4309 bytes frente a v57. Navegación indicativa aislada: primera 284 ms, repetida 115 ms, offline 131 ms. Android/Safari físicos pendientes.

### Corrección de I09A: eliminación con historial

- `npm test` **64/64**: fondo con saldo y dependencias, ingreso distribuido, presupuesto con períodos, cuenta/categoría con operaciones; respaldo anterior y posterior íntegros. Sintaxis y diff correctos.
- Chromium aislado: vista previa con nombre y conteos, `borrar` rechazado, `BORRAR` aceptado; fondo distribuido eliminado sin borrar ingreso y restaurado con Deshacer. Más sin desbordamiento 320/390/844/1440 y recarga offline controlada por SW.
- Shell v59: **132 recursos / 7 169 295 bytes**, excluida raíz; +6702 bytes frente a v58. Navegación indicativa aislada 289/118/151 ms (primera/repetida/offline). Android/Safari físicos pendientes.

## I09B — Drive opcional (03/12/2026)

- `npm test` **67/67**; `node --check` de app, backup, drive, drive-auth, repository y SW; `git diff --check` correctos. Tests nuevos: JSON válido >10 MB, página remota repetida, metadatos de carga alterados y confirmación de cola solo para la versión/conjunto correcto.
- Chromium aislado `127.0.0.1:4220`: Más sin desbordamiento a 320/390/844/1440 px; configuración con Client ID sintético, una versión pendiente tras guardado local, cola persistente tras recarga offline controlada por SW, sin errores JS. 560/191/203 ms de navegación inicial/repetida/offline, valores indicativos. Shell v61: 132 recursos / 7 169 980 bytes sin comprimir y sin entrada raíz.
- Prueba real de OAuth, subida, descarga y restauración de Drive **pendiente** por falta de Client ID/origen/cuenta de prueba autorizados; ninguna conexión remota fue realizada. El usuario dispensó esta prueba para I09B el 03/12/2026 y decidió retomarla después.

## I10 — Validación integral (03/12/2026)

- Node v24.22.3, Chromium 156.0.8078.79; Firefox no disponible. `npm test` **67/67**; sintaxis de todos los `.js`/`.mjs` y `git diff --check` correctos. Benchmark sintético de 10 000 movimientos: validación 121 ms, resúmenes 40 ms, heap usado 18 502 968 bytes; cifras indicativas de este entorno.
- Chromium aislado `127.0.0.1:4221`: 11 rutas × cuatro apariencias × 320/390/768/1440 px = 176 combinaciones sin desbordamientos, imágenes rotas ni errores JS. A 200 % de zoom CSS sobre 1280 px, Más no desbordó. Foco de teclado visible; controles/imágenes visibles de las 11 rutas con nombre o texto accesible. Contraste de texto principal/papel mínimo **7,20:1** y texto secundario/papel mínimo **5,57:1** entre las cuatro apariencias. El cambio rápido de temas se repitió con espera de guardado y las cuatro se aplicaron sin errores.
- Con datos sintéticos: fondo CRC 125,50 guardado como 12550 unidades menores, JSON descargado/importado con vista previa y copia anterior restaurada; JSON inválido rechazado sin cambiar dos fondos. Ojo móvil ocultó `CRC 125,50` como `••••` y la recarga restauró la visibilidad. Navegación indicativa: 686 ms inicial, 233 ms repetida, 260 ms offline.
- PWA: desde shell v59 se instaló v61 en el mismo origen, se conservó un fondo sintético y se reabrió offline; tras activación estable quedó solo la caché v61. En subruta `/saldo-preview/`, el SW controló la página y Más reabrió offline sin imágenes rotas. Shell v61 sin cambios de ejecución frente a I09B: 132 recursos / 7 169 980 bytes sin comprimir, excluida la raíz. Las tres licencias SIL OFL locales están presentes; no se incorporaron recursos visuales nuevos.
- Pendientes: Drive real diferido por el usuario, Firefox ausente, revisión física final, cuota de almacenamiento llena y auditoría WCAG completa no ejecutadas. No se afirma equivalencia entre Chromium y Safari/Firefox ni verificación de Drive real.

### Corrección I10 — moneda predeterminada (03/12/2026)

- `npm test` **70/70**; sintaxis JS y cierre de versiones del shell correctos. Nuevas pruebas: 19 códigos ofrecidos, dos y cero decimales, preferencia antigua sin migración destructiva, cambio sin conversión, JSON íntegro y escenario de Brújula.
- Chromium aislado `127.0.0.1:4227`: GTQ persistió tras recarga y preseleccionó fondo nuevo; se guardaron GTQ 125,50 como 12550 unidades menores y CLP 1234 como 1234, con el primero intacto. Meta y cuenta nuevas empezaron en CLP; límite, deuda y recurrencia empezaron en PEN. Brújula abrió CLP desde preferencia, creó dos metas CLP, adoptó MXN tras una visita inicial sin escenario guardado y conservó un escenario USD cuando la preferencia cambió a PEN. El reporte inició en USD después de recargar con un fondo CRC existente. Más, cuatro temas × 320/390/768/1440 px, sin desbordamiento ni errores JS.
- Desde shell v61 a v62 en origen aislado `127.0.0.1:4229`: fondo CRC 125,50 y revisión 1 conservados, nueva preferencia ausente tratada como CRC, recarga offline correcta. Shell v62: 132 recursos / 7 172 471 bytes, +2491 frente a v61. Benchmark 10k: 31/25 ms validación/resúmenes, heap 18 588 336 bytes; valores indicativos de este entorno.

## Publicación en repositorio original y APK — 03/12/2026

- Fuente aprobada I10 más contenedor Android: `npm test` 71/71; prueba de exportación nativa por bloques; sintaxis JS y `git diff --check` correctos.
- `:app:assembleDebug` y `:app:lintDebug` correctos. Lint conserva dos advertencias conocidas: targetSdk 34 y JavaScript requerido por la app local. APK v2 firmada, comprimido íntegro, 133/133 recursos offline incluidos y cuatro archivos críticos iguales al origen. `io.github.sfreminvillei.saldo`, minSdk 26.
- Pendiente en dispositivo físico: abrir sin red, IndexedDB, rotación, importación/exportación mediante selector de Android. Drive real sigue diferido. Detalle en `docs/implementacion/REPORTE-PUBLICACION.md`.

## Inicio guiado y APK 0.9.1 — 03/12/2026

- `npm test` **72/72**; sintaxis de JS modificado y cierre de rutas del shell v64 correctos.
- Chromium aislado `127.0.0.1:4233`, 320/390/900/1440 px: bienvenida y un logo oficial visible, moneda USD persistente en Más, seis pasos, perfil Warren abierto en Brújula, no repetición tras recarga y cero errores JS. Guía y Más: enlace a Brújula sin superposición ni desbordamiento horizontal. Omitir guía y recargar offline con SW controlador conserva Inicio sin mostrar de nuevo el asistente.
- Gradle `:app:assembleDebug` y `:app:lintDebug` correctos. APK 0.9.1, versionCode 2, firma válida e idéntica a la anterior, 134/134 recursos del shell v64 y seis fuentes críticas idénticas. Revisión física del flujo nuevo pendiente.
- GitHub `main` en `e619d7b`, APK remota con SHA-256 idéntico y flujo «Verificar SALDO» concluido con éxito.

### Corrección de Guardado y privacidad visual

- `npm test` 72/72, sintaxis y `git diff --check` correctos. Gradle `:app:assembleDebug` y `:app:lintDebug` correctos.
- Chromium aislado `127.0.0.1:4234`, fondo sintético CRC 5 000: en 390/900/1440 px el aviso flotante de «Guardado en este dispositivo» quedó oculto y el texto apareció en Más → Guardado. El ojo pasó de `aria-pressed=false` a `true`, ocultó el importe como `••••` y lo restauró a `CRC 5 000`; cero errores JS. Sidebar: botón 40×40 px a la izquierda. Los avisos de borrador/error conservan su presentación.
- APK 0.9.2, versionCode 3, 134/134 recursos del shell v65 y cuatro fuentes críticas idénticas. Firma idéntica a la APK 0.9.1. Prueba física pendiente.
- Publicación: `main` en `6a21583`; descarga remota con SHA-256 `25c147c42677989291244027184003235d520711589066aefe4a7c85818a8ede`, idéntico al archivo local; flujo «Verificar SALDO» exitoso.

### Corrección del cierre educativo del inicio guiado

- `npm test` 72/72; `node --check` de app, onboarding, compass y SW; `git diff --check` correctos. Shell v66 con cierre de importaciones verificado.
- Chromium aislado `127.0.0.1:4235` a 390/900 px: última pantalla educativa sin selector de perfil; «Conocer Brújula» abre Inicio y aprender aunque Distribución estuviese guardada como pestaña, sin cambiar el escenario persistido ni emitir errores JS. Recarga offline controlada por SW reabre Brújula en la pestaña guardada.
- Gradle `:app:assembleDebug :app:lintDebug` correctos; APK 0.9.3, versionCode 4, firma coincidente con 0.9.2, ZIP íntegro, 133/133 recursos del shell idénticos. Android físico pendiente.
