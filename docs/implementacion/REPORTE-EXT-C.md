# EXT-C — Guía y Planificación (01/12/2026, Costa Rica)

Estado: **EN_REVISION**. EXT-B aprobada por el usuario; base `1a3041a`. Rama de prueba: `saldo/ext-c-preview` en `sfreminvillei/saldo-preview`. I07 del plan maestro permanece EN_REVISION.

## Entrega

- La cabecera de Guía muestra el mismo archivo aprobado `ahorro-fondos` que Más → Primeros pasos. Los seis pasos tienen, en orden, Cuentas reales, Ahorro, Gastos, Distribución, Metas corregidas y Respaldo. La brújula aprobada permanece al final de la guía. No cambiaron los textos ni el orden de pasos.
- Planificación conserva `metas-planes` y ahora presenta imagen y encabezado en dos columnas en escritorio, una en móvil, sin recorte. Esto aprovecha el espacio horizontal señalado por el usuario.
- Movimientos no contiene un bloque explicativo de planificación. Según `MAPEO.md`, no se añadió una imagen ni contenido artificial allí. No cambiaron datos ni controles.
- CSS y JS versionados junto con SW v52; todos los recursos usados ya estaban precargados desde EXT-B.

## Pruebas

- `npm test`: **52/52**; `node --check` de app y SW y `git diff --check` correctos.
- Chromium 390/844/1440 px: Guía (ocho imágenes), Planificación (una), Movimientos (sin imagen añadida), sin errores JS ni desbordamiento. Captura horizontal de Planificación inspeccionada.
- Con SW controlando, Guía y Planificación reabrieron offline con todas sus imágenes decodificadas. Revisión física en teléfono/ordenador y cuatro apariencias pendiente para EXT-D.

## Verificación manual

1. Seleccionar `saldo/ext-c-preview` en GitHub Pages y comparar el frasco de Primeros pasos con la cabecera de Guía.
2. Recorrer las seis tarjetas de Guía y comprobar imágenes, enlaces y textos.
3. Abrir Planificación en escritorio horizontal y móvil vertical; revisar el espacio junto al encabezado y que la bandera no se recorte.
4. Confirmar que Movimientos conserva sus filtros y registros; probar Guía y Planificación sin conexión tras cargarlas.

Siguiente subfase solo tras aprobación: **EXT-D**, revisión integral visual, offline y rendimiento. Modelo recomendado: **Sol Medio**; Terra Medio opcional para revisión visual según `MODELOS.md`.
