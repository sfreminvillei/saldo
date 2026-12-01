# I04A — Navegación e Inicio (01/12/2026)

## Cambios

- Navegación superior en escritorio con las rutas existentes, el control de privacidad y acceso a Registrar. En móvil se mantienen cinco posiciones fijas: Inicio, Fondos, Registrar, Movimientos y Más. Planificación sigue accesible desde Más y su ruta directa `#planes` permanece válida.
- Registrar abre una pantalla con acciones reales existentes: gasto, nuevo fondo e ingreso en una cuenta existente. Si no hay cuenta, ofrece abrir Cuentas. No se alteraron formularios ni reglas de datos.
- Inicio mantiene el disponible virtual por moneda separado de las cuentas. Si hay fondos, agrega un anillo para la categoría principal del gasto bruto del mes y una línea de gasto bruto diario de siete días, ambos de una moneda explícita y con cifras textuales. Se basan en `reportSummary` existente. Con privacidad activada, los gráficos se ocultan por completo.
- Shell offline v42, 34 archivos precargados, 531 833 bytes sin comprimir; sin límite fijo. Rutas relativas y versiones HTML/SW coherentes.

## Pruebas

- `npm test`: 49/49. `node --check` de `src/app.js` y `sw.js`, `git diff --check`: correctos. Benchmark existente con 10 000 transacciones: validación 61 ms, resúmenes 26 ms; no mide renderizado visual.
- Chromium aislado a 320, 390, 768 y 1440 px: sin desbordamiento horizontal ni errores JS; Registrar abrió el formulario de gasto, Más abrió Planificación. Se inspeccionaron capturas de 390 y 1440 px.
- Con datos sintéticos a 390 px: fondo ₡100 + gasto ₡25 asignado dejó ₡75; el anillo mostró ₡25 brutos, la línea siete días, y la recarga conservó ₡75. La privacidad ocultó los gráficos. Shell v42 controló otro origen aislado y reabrió `#registrar` sin servidor.

## Revisión pendiente

- Revisar navegación con teclado y zoom 200 %, cuatro apariencias, gráficos con datos propios de prueba y teléfono físico. La URL pública de Pages no fue verificable desde este entorno (`ERR_TUNNEL_CONNECTION_FAILED`), aunque el usuario informó haberla configurado y revisado I03. El signo de colones y el ajuste de la marca quedan pendientes de recurso corregido por el usuario; no se sustituyó la fuente oficial.
