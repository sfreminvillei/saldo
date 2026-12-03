# Inicio guiado posterior a I10 — 03/12/2026

Por solicitud explícita del usuario, esta mejora se publica directamente en `sfreminvillei/saldo` `main`. No inicia otra fase del plan I01–I10 ni altera las aprobaciones previas.

- Una instalación sin datos muestra bienvenida con el logo oficial, selección de moneda general, seis instrucciones compartidas con «Empezar con SALDO» y cierre opcional con los siete modelos existentes de Brújula.
- «Omitir guía» está disponible arriba en todas las pantallas. Un conjunto existente o una guía ya completada no vuelve a mostrarla.
- El perfil elegido abre Distribución en Brújula como simulación editable. La creación de fondos sigue requiriendo su vista previa y confirmación; no se crean ingresos ni movimientos automáticos.
- Los enlaces a Brújula de Guía y Más tienen espacio propio, sin montarse sobre el texto.

Pruebas: `npm test` 72/72; Chromium 320/390/900/1440 px, elección USD y Warren, recarga, omisión, offline y ausencia de superposiciones; Gradle build y Lint correctos. APK 0.9.1 firmada con la misma clave de depuración que 0.9.0. Android físico y GitHub Pages visual pendientes de revisión del usuario; Drive real sigue diferido.

APK 0.9.1: 134/134 recursos del shell v64 incluidos, seis fuentes críticas idénticas a las del repositorio, firma válida, versionCode 2, SHA-256 `daf14d105f2c3a4b262824a6286717927a45bd28dc8ae8e332060654f7fc3bfc`.

GitHub confirmó `main` en `e619d7b`; la APK descargada del repositorio coincide en SHA-256 y el flujo «Verificar SALDO» terminó con éxito. La URL de Pages no se comprobó visualmente desde este entorno; abrirla en el dispositivo sigue siendo parte de la revisión.
