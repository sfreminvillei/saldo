# EXT-B — Imágenes editoriales en Más (01/12/2026, Costa Rica)

Estado: **EN_REVISION**. EXT-A aprobada por el usuario tras revisar la galería; base `aae8e1e`. Rama local `implementacion/ext-b-mas`; destino autorizado de revisión: `saldo/ext-b-preview` en `sfreminvillei/saldo-preview`. I07 del plan maestro sigue EN_REVISION.

## Cambios

- Se integraron ocho obras nuevas en las tarjetas de Más: Privacidad, Cuentas, Planificación, Distribución, Categorías, Guardado, Apariencia y Respaldo. La imagen de Respaldo se reutiliza en Drive; Guardado, en Tus datos. Modo de uso reutiliza `ahorro-fondos`. Primeros pasos conserva exactamente `ahorro-fondos`.
- Se añadieron dos viñetas breves por tarjeta a partir de la funcionalidad existente. Se conservaron textos, botones, advertencias, validaciones y comportamiento financiero. Borrar datos no recibió una imagen ambigua; su confirmación sigue igual.
- Imágenes 480/960/1672 con `srcset`, tamaño intrínseco, carga diferida y sin recorte. SW v51 precarga las 24 variantes usadas; rutas de CSS/JS versionadas conjuntamente.
- La URL oficial del logo de Google Drive indicada en el paquete respondió 403 por la red restringida del entorno. No existe un archivo oficial en el ZIP o repositorio, así que el logo queda pendiente; la ilustración de respaldo aparece separada y no sugiere conexión completada.

## Pruebas

- `npm test` **52/52**; `node --check src/app.js`, `node --check sw.js`, `node --check tests/sw-assets.test.js` y `git diff --check` correctos.
- Chromium a 390, 844 y 1440 px en Más: doce imágenes decodificadas, sin desbordamiento horizontal ni errores JS; 17 botones presentes. Captura a 844 px inspeccionada.
- SW v51 controló el origen; Más reabrió offline a DPR 2 con las doce imágenes decodificadas. Shell: **128 recursos / 6 576 058 bytes** frente a 104 / 1 262 092 en I07. Sin límite fijo de tamaño. Safari/Android físicos y rendimiento integral corresponden a EXT-D.

## Revisión manual

1. Seleccionar `saldo/ext-b-preview` en GitHub Pages del repositorio de prueba y abrir Más en teléfono y escritorio.
2. Revisar imágenes y viñetas en cuatro apariencias; comprobar que los controles siguen visibles.
3. Comprobar que Primeros pasos conserva el frasco anterior, y Borrar datos no muestra imagen de guardado.
4. Cargar Más en línea, desconectar y volver a abrirlo; verificar las ilustraciones.

Siguiente subfase solo tras aprobación: **EXT-C**, Guía, Planificación y Movimientos. Modelo recomendado: **Sol Medio**; revisión visual específica, Terra Medio opcional según `MODELOS.md`. El vacío lateral de Planificación horizontal queda asignado a EXT-C.
