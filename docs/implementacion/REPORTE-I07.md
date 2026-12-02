# I07 — Ilustraciones (02/12/2026)

Estado: EN_REVISION. Base I06 `dc4457f`. Rama local `implementacion/i07-ilustraciones`; rama de prueba `saldo/i07-preview` en `sfreminvillei/saldo-preview`. No se modificó el repositorio original.

## Entrega

- Copiadas sin edición las cuatro ilustraciones WebP oficiales y sus cuatro variantes 480. Los ocho archivos coinciden byte a byte con el kit corregido; se conserva `inventario.json`.
- Brújula en «Empezar con SALDO», Gastos y Metas en pasos pertinentes, Metas también en Planificación y Ahorro en la tarjeta «Primeros pasos» de Más. No se añadió control de Brújula futura.
- `srcset` usa los anchos reales 480/829 px, carga diferida, decodificación asíncrona, texto alternativo descriptivo y encuadre sin recorte.
- SW v50 precarga ambas variantes para uso sin conexión. 104 recursos y 1 262 092 bytes sin comprimir frente a 96 recursos y 575 529 bytes en I06; sin límite fijo de tamaño. El incremento es 686 563 bytes por las imágenes.

## Pruebas

- `npm test`: 51/51, incluida prueba nueva de las ocho imágenes WebP en el shell; conserva las comprobaciones anteriores.
- `node --check src/app.js`, `node --check sw.js`, `git diff --check`: correctos.
- Chromium aislado: rutas Más, Guía y Planificación a 390/844/1440 px; imágenes decodificadas, sin desbordamiento horizontal ni errores JavaScript. Captura de Más a 1440 px inspeccionada.
- Chromium con SW controlando: Guía recargó sin conexión con tres imágenes 480 a DPR 1 y tres originales a DPR 2; todas decodificaron. No se probaron Safari/Android físicos ni cuota llena del dispositivo.

## Revisión manual

1. En Más, revisar «Primeros pasos» y la imagen del frasco.
2. Abrir la guía y revisar brújula, cuaderno y escaleras/bandera sin cortes.
3. Abrir Planificación y comprobar las escaleras/bandera en claro y oscuro.
4. Tras cargar la página en línea, desconectar y volver a abrir Más y Guía.

Siguiente fase, solo tras aprobación: I08A, Brújula educativa. Modelo recomendado por `MODELOS.md`: **Sol Medio**.
