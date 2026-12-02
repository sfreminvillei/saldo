# EXT-A — Inspección de expansión editorial (01/12/2026, Costa Rica)

Estado: **EN_REVISION**. Rama local `implementacion/ext-a-inventario`, base I07 `3e63019`. I07 permanece EN_REVISION y no se aprueba ni se inicia I08A. Sin cambios de interfaz, SW ni publicación.

## Paquete e integridad

- Las tres partes `.7z.001`–`.003` abrieron como archivo multivolumen válido; contienen el ZIP original de 35 388 160 bytes (SHA-256 `75f1192e60bc3f8ac92d94fb80467bb00c0b56581251f1234c655dc597e6c3db`). `unzip -t` pasó. Los **54 hashes** de `SHA256SUMS.txt` coincidieron.
- Se leyeron `docs/CODEX.md`, `docs/MAPEO.md`, `README.md`, `inventario.json` y `galeria.html`. El paquete tiene diez obras nuevas: 30 WebP (480, 960 y 1672 px), diez PNG originales de archivo y ocho WebP de referencia v1. Los ocho de referencia son idénticos a los ya integrados; no se duplicaron.
- Fuente extraída fuera de la app: `/workspace/saldo-reference/expansion/paquete/SALDO-Expansion-Ilustraciones-v1.0/`. La galería local es solo de revisión. Se prepararon **24 WebP** (ocho obras × tres tamaños, 5 310 512 bytes) en `assets/saldo/ilustraciones/expansion/`, comprobados byte a byte. Los dos diseños alternativos, PNG originales y galería no se copiaron al sitio.

## Mapeo validado contra la app actual

| Recurso nuevo | Uso previsto |
|---|---|
| `privacidad-visual` | Más → Privacidad visual; aclarar que no cifra los datos. |
| `cuentas-reales` | Más → Cuentas reales; Guía paso 1. |
| `planificacion` | Más → Planificación; Movimientos solo si existe una explicación de planificación, hoy ausente. No reemplaza `metas-planes` aprobado en Planificación. |
| `distribucion-ingresos` | Más → Distribución; Guía paso 4. |
| `categorias` | Más → Categorías. |
| `guardado-local` | Más → Guardado y Tus datos; **no** Borrar datos sin aprobación de una pieza específica. |
| `apariencia` | Más → Apariencia. |
| `respaldo-recuperacion` | Más → Respaldo, Drive opcional y Guía paso 6. |

Reutilización aprobada existente: `ahorro-fondos` queda en Más → Primeros pasos y debe repetirse en la cabecera de Guía durante EXT-C; `ahorro-fondos` en Guía paso 2, `gastos-control` en paso 3 y `metas-planes` corregida en paso 5. La cabecera actual de Guía usa `brujula-financiera`; EXT-C deberá conservar el archivo y reubicarlo donde el mapa y la pantalla real lo permitan. `primeros-pasos` y `brujula-horizontes` nuevos quedan como alternativas **sin sustitución automática**. Modo de uso puede reutilizar la pieza aprobada de Primeros pasos; el mapeo de una pieza distinta es provisional. El bloque de explicación de planificación no existe en `renderTransactions`, por lo que EXT-C no debe inventarlo para mostrar una imagen.

El logotipo oficial de Google Drive **no está en el ZIP ni en los assets actuales**. `CODEX.md` da la fuente oficial, pero este entorno restringe esa descarga. Queda pendiente obtener el binario oficial antes de mostrarlo; no dibujar uno alternativo ni cambiar OAuth o estados de copia.

## Integración posterior y disposición

- EXT-B/C usarán las rutas preparadas bajo `assets/saldo/ilustraciones/expansion/`, `srcset` 480/960/1672, dimensiones intrínsecas y carga diferida según posición. Versionar `src/app.js`, `index.html` y `sw.js` conjuntamente; registrar en caché solo recursos efectivamente mostrados y verificar subruta de GitHub Pages y offline.
- El usuario mostró un vacío a la derecha de la imagen actual en Planificación horizontal. Causa comprobada: figura hija directa de `main` con `max-width:380px`. EXT-C debe integrarla con contenido cercano mediante composición responsiva, manteniendo aspecto y sin recorte. Comprobar móvil vertical y escritorio horizontal.
- Las viñetas de Más han de derivarse solo de comportamiento y textos ya existentes. No se tocan datos, controles críticos ni lógica financiera.

## Pruebas y revisión manual

- Archivo multivolumen, ZIP, 54 hashes y 24 copias: correctos. `npm test`: **51/51**; `git diff --check`: correcto. No hay cambios JS; pruebas de interfaz/offline de estas piezas pertenecen a EXT-B/C/D.
- Revisar la galería local en `/workspace/saldo-reference/expansion/paquete/SALDO-Expansion-Ilustraciones-v1.0/galeria.html`, en particular privacidad, planificación y respaldo. Confirmar que se preserva la imagen actual de Primeros pasos y que la pieza de borrado queda pendiente. Verificar la captura del vacío en Planificación como referencia para EXT-C.

Siguiente subfase tras aprobación: **EXT-B**, Más. Modelo recomendado: **Sol Medio** para composición responsiva y caché, siguiendo el criterio de `MODELOS.md` para UI visual. No iniciar automáticamente.
