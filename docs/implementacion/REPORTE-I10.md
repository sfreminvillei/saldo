# I10 — Validación integral y entrega para revisión (03/12/2026)

Estado: **APROBADA** el 03/12/2026 («Si, lo apruebo»), tras la corrección de moneda predeterminada solicitada por el usuario. Lista para una decisión de publicación separada en el alcance aprobado. I09B quedó aprobada con prueba real de Google Drive diferida; la conexión real no está verificada. Rama de corrección `implementacion/i10-moneda-predeterminada`, checkpoint `94efa70`; vista previa `saldo/i10-moneda-preview` en `sfreminvillei/saldo-preview`. `origin/main` y su Pages no se modificaron. No se inició una fase posterior ni se publicó la versión final.

## Alcance y archivos

La validación inicial de I10 no cambió el código de ejecución ni la identidad visual. Después, la corrección de moneda predeterminada añadió una preferencia y amplió las monedas admitidas sin sustituir recursos visuales; se detalla al final. Se actualizó `docs/MANUAL_SALDO.md` para explicar Brújula, recuperación, eliminación protegida y moneda. `docs/implementacion/REPORTE-I09B.md` registra la dispensa; este informe, `docs/implementacion/ESTADO.md`, `docs/TEST_REPORT.md`, `STATUS.md` y `FEATURE_MATRIX.md` registran pruebas y pendientes.

## Evidencias

- `npm test` **67/67**; sintaxis de todos los JS/MJS y `git diff --check` correctos. Benchmark sintético de 10 000 movimientos: 121 ms de validación, 40 ms de resúmenes, 18 502 968 bytes de heap usado en Node v24.22.3. Son mediciones de este entorno, no umbrales de dispositivos.
- Chromium 156 en origen aislado: 11 rutas, cuatro apariencias y anchos 320/390/768/1440 px, **176 combinaciones**, sin desbordamientos, imágenes rotas ni errores JS. Más sin desbordamiento a zoom CSS 200 % con ventana de 1280 px; foco visible al navegar con teclado, controles e imágenes visibles con nombres accesibles. Contraste mínimo de texto principal/papel 7,20:1 y secundario/papel 5,57:1. La inspección visual de Planificación horizontal y Más móvil oscuro no mostró nuevos vacíos o cortes. Esto no es una auditoría WCAG completa.
- Datos sintéticos: fondo CRC 125,50 persistió como 12550 unidades menores; descarga e importación JSON, vista previa y restauración de copia anterior devolvieron dos fondos íntegros. Un JSON inválido no cambió los datos. El ojo móvil ocultó el importe y la recarga lo volvió a mostrar. Navegación indicativa: 686/233/260 ms inicial/repetida/offline.
- PWA: actualización real de caché v59 a v61 en un origen de prueba, fondo sintético intacto y recarga offline correcta; tras activación estable quedó solo v61. Subruta `/saldo-preview/` también abrió Más offline con SW e imágenes intactas. Shell v61: **132 recursos / 7 169 980 bytes** sin comprimir, excluida la raíz; igual que I09B. Se verificó que existen las tres licencias SIL OFL de fuentes. Ninguna imagen nueva fue creada o sustituida.

## Límites y pendientes

- La conexión real, subida y restauración de Google Drive **no están verificadas**; el usuario dispensó esa prueba para I09B y quiere retomarla al terminar el resto. La app local, JSON y CSV siguen operativos sin Drive.
- Firefox no está instalado en este entorno. Safari/Android físicos finales, cuota local llena y una auditoría WCAG completa no se comprobaron aquí. El usuario revisará la vista previa en sus dispositivos. Las proporciones finales del logotipo siguen pendientes de los archivos corregidos que el usuario planea aportar; el logotipo oficial de Drive no está incluido en los recursos disponibles. No se sustituyeron por alternativas.
- Tras la aprobación de I10, el alcance revisado se marca **LISTO_PARA_PUBLICAR**. Esto no acredita Drive real, Firefox ni una auditoría WCAG completa; esos pendientes permanecen documentados. Una orden separada y explícita será necesaria para actualizar el repositorio original.

## Revisión manual solicitada

1. En iPhone y Android, revisar Inicio, Presupuestos, Planificación, Movimientos y Más en vertical y horizontal, en claro y oscuro; comprobar que filtros, gráficos y diálogos no se cortan.
2. Con datos de prueba, registrar un gasto con céntimos, ocultar/mostrar importes, recargar y comprobar saldo e historial.
3. Descargar un JSON de prueba, importarlo tras un cambio y restaurar la copia anterior; comprobar los saldos. Conservar ese JSON fuera del navegador.
4. Instalar o abrir SALDO offline tras la primera carga completa; confirmar que la navegación y las ilustraciones siguen disponibles.

## Reversión de código

Para volver al checkpoint previo en el repositorio de vista previa, seleccionar de nuevo la rama `saldo/i09b-preview` en GitHub Pages o hacer checkout de `78f7714` en una copia local. No limpiar IndexedDB ni usar `git reset --hard` sobre el trabajo del usuario. Una actualización de código en el **mismo origen** conserva IndexedDB; al cambiar de origen, exportar/importar un JSON de prueba y verificar los datos. I10 solo cambia documentación, por lo que el shell de ejecución sigue en v61.

`MODELOS.md` no define una fase posterior a I10. Si el usuario pide correcciones técnicas de esta fase, mantener **Sol Alto**; esperar su aprobación antes de cualquier publicación.

## Corrección I10 — moneda predeterminada (03/12/2026)

- Más incorpora un selector con 19 monedas: CRC inicial, USD, EUR, GTQ, HNL, NIO, PAB, BZD, MXN, COP, PEN, CLP, ARS, BRL, BOB, DOP, PYG, UYU y VES. La elección se guarda como preferencia y preselecciona solo formularios nuevos. COP/CLP/PYG usan unidades enteras; las demás, dos decimales. No hay conversión ni cambio de importes o monedas previas.
- Brújula usa la preferencia únicamente para un escenario nuevo; escenarios guardados conservan su moneda. Se amplió la validación para los 19 códigos y la conversión a metas usa la precisión de cada moneda. No se cambió el esquema de IndexedDB: respaldos anteriores sin la preferencia siguen siendo válidos y muestran CRC.
- `npm test` **70/70**, incluida prueba de precisión, datos existentes intactos, respaldo anterior y escenario de Brújula. Sintaxis y cierre del shell correctos. Chromium aislado: GTQ y CLP persistentes, nuevos fondos y formularios de meta/cuenta/límite/deuda/recurrencia, dos metas CLP desde Brújula, escenario USD conservado al pasar la preferencia a PEN; Más sin desbordamiento en cuatro temas a 320/390/768/1440 px, sin errores JS. Actualización v61→v62 conservó fondo CRC 125,50 y abrió offline. Benchmark 10k indicativo: 31 ms validación, 25 ms resúmenes, 18 588 336 bytes de heap. Shell v62: **132 recursos / 7 172 471 bytes**, +2491 frente a v61.
- El usuario aprobó esta versión el 03/12/2026. No informó resultados detallados de las comprobaciones físicas de la corrección; no se atribuyen pruebas no comunicadas. La prueba real de Drive se realizará después, según su decisión.
