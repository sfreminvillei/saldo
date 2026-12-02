# EXT-A — Inspección de expansión editorial (02/12/2026)

Estado: **BLOQUEADA**. Rama local `implementacion/ext-a-inventario`, base I07 `3e63019`. I07 permanece EN_REVISION y no se aprueba ni avanza I08A. No se modificó la interfaz ni se publicó una rama nueva.

## Fuente y acceso

- Drive identificó `SALDO-Expansion-Ilustraciones-v1.0.zip`, MIME `application/zip`, 35 388 160 bytes, ID `1uRtugLYg7kIDE6nqZzWBgz8pjFYitz3W`.
- No existe copia extraída en `/workspace`. La descarga autenticada devolvió una referencia temporal que respondió HTTP 403 desde este entorno; la transferencia de archivos subidos admite hasta 32 MiB y rechazó este ZIP; la lectura directa del conector y la apertura en navegador fallaron por transporte/red. La política de red del entorno solo habilita registros de paquetes y GitHub; bloquea `sdmntprcentralus.oaiusercontent.com`, dominio temporal de entrega. Se solicitó agregar únicamente ese dominio y el sistema rechazó la solicitud porque la configuración publicada no permite ampliar ese acceso. No se recibió ningún byte útil del ZIP.
- Por ello **no se han leído** `docs/CODEX.md`, `docs/MAPEO.md` ni la galería; no se pueden confirmar estructura, nombres, número de imágenes, variantes, reutilizaciones ni el uso exacto del logotipo de Google Drive. No inferirlos de la lista de secciones del pedido.

## Ubicación y preparación

1. Colocar el ZIP como fuente de referencia en `/workspace/saldo-reference/expansion/SALDO-Expansion-Ilustraciones-v1.0.zip`, fuera de la raíz publicada y del repositorio.
2. Extraerlo en `/workspace/saldo-reference/expansion/paquete/`. Validar rutas, cantidad, hashes, tipos, dimensiones, licencias y galería; leer primero `docs/CODEX.md` y `docs/MAPEO.md`.
3. Después de validar el mapeo, copiar solo archivos usados a `assets/saldo/ilustraciones/expansion/`, conservando los ocho WebP existentes. El logotipo de Drive, si el paquete lo incluye y el mapeo lo exige, tendrá ruta separada de las ilustraciones y uso limitado a ese contexto.
4. EXT-B/C deberán versionar las rutas reales en `sw.js`, `index.html` y módulos modificados, con carga adaptativa y prueba offline. EXT-A no registra rutas inexistentes.

## Estado actual de las vistas

- Ya hay cuatro ilustraciones del kit corregido: Brújula, Ahorro, Gastos y Metas, con variantes 480, en Más, Guía y Planificación. La imagen de Primeros pasos en Más es Ahorro; cualquier cambio de coherencia con la guía dependerá de `MAPEO.md`.
- La imagen actual de Planificación es hija directa de `main` y `.saldo-illustration` limita su ancho a 380 px. La captura del usuario muestra un gran vacío a la derecha en escritorio horizontal. En EXT-C se debe integrar en una composición responsiva con el contenido cercano, sin ampliar artificialmente ni recortar la imagen. Verificar móvil vertical y escritorio horizontal.

## Verificación y siguiente paso

- Línea base `npm test`: **51/51**. Ningún archivo de producto modificado; pruebas de imágenes nuevas, galería, offline y rendimiento **pendientes** porque el paquete no está disponible.
- Para desbloquear EXT-A, aportar la carpeta extraída en la ubicación anterior, o adjuntar `docs/CODEX.md`, `docs/MAPEO.md`, galería/manifiesto y recursos en partes accesibles. Entonces completar inventario y prueba antes de presentar EXT-A para aprobación. **No iniciar EXT-B todavía.**
- Modelo recomendado para EXT-B cuando EXT-A esté aprobada: **Sol Medio**, por composición responsiva y caché; `MODELOS.md` recomienda ese nivel para cambios de interfaz comparables.
