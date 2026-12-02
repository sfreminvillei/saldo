# I07 — Ilustraciones (02/12/2026)

Estado: **APROBADA** el 02/12/2026 por autorización expresa del usuario para cerrar I07 al cumplir sus criterios. Entrega original desde I06 `dc4457f`; cierre tras EXT-D aprobada `6a0d85a`, rama `implementacion/i07-cierre-eje-y`, vista previa `saldo/i07-cierre-preview` en `sfreminvillei/saldo-preview`. No se modificó el repositorio original.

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

## Revisión manual del checkpoint inicial (histórica)

1. En Más, revisar «Primeros pasos» y la imagen del frasco.
2. Abrir la guía y revisar brújula, cuaderno y escaleras/bandera sin cortes.
3. Abrir Planificación y comprobar las escaleras/bandera en claro y oscuro.
4. Tras cargar la página en línea, desconectar y volver a abrir Más y Guía.

## Cierre de I07 tras EXT-D

- Las cuatro ilustraciones y sus variantes originales siguen intactas. La expansión aprobada reubicó la brújula en Más → Modo de uso; la guía muestra cabecera y pasos sin duplicado próximo. Metas y planes conserva la pieza corregida con escalera y bandera. No se introdujo ninguna imagen nueva en este cierre.
- Por solicitud expresa del usuario, Gasto diario muestra referencias del eje Y (0, mitad aproximada y máximo) en la moneda del título; conserva las siete fechas y la lista de importes exactos. Se corrigió el recorte del último día. El gráfico permanece oculto al activar privacidad.
- Se actualizó el selector temático del campo de Drive a su nueva ubicación dentro de Respaldo y recuperación, sin cambiar controles ni datos. App v39, tema v6 y shell v54 versionados juntos.
- `npm test` **52/52**, `node --check` de app/SW y `git diff --check` correctos. Chromium con gasto sintético a 320/390/844/1440 px: referencias y fechas presentes, sin recorte ni desbordamiento; privacidad comprobada. Recarga offline con SW controlando conservó el gráfico y sus etiquetas. Medidas indicativas de navegación en Chromium aislado: primera 384 ms, repetida 163 ms, offline 145 ms. Shell: **131 recursos / 7 112 117 bytes** sin comprimir, excluida la entrada raíz; 987 bytes más que v53, sin máximo fijo.

Revisión manual: ver el eje Y en Inicio con gastos recientes, en CRC y otra moneda si se usa; comprobar el último día en teléfono y escritorio, el ojo de privacidad y la recarga sin conexión. I08A, Brújula educativa, queda NO_INICIADA. Modelo recomendado por `MODELOS.md`: **Sol Medio**.
