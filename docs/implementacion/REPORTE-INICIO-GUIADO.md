# Inicio guiado posterior a I10 — 03/12/2026

Por solicitud explícita del usuario, esta mejora se publica directamente en `sfreminvillei/saldo` `main`. No inicia otra fase del plan I01–I10 ni altera las aprobaciones previas.

- Una instalación sin datos muestra bienvenida con el logo oficial, selección de moneda general, seis instrucciones compartidas con «Empezar con SALDO» y cierre opcional con los siete modelos existentes de Brújula.
- «Omitir guía» está disponible arriba en todas las pantallas. Un conjunto existente o una guía ya completada no vuelve a mostrarla.
- El perfil elegido abre Distribución en Brújula como simulación editable. La creación de fondos sigue requiriendo su vista previa y confirmación; no se crean ingresos ni movimientos automáticos.
- Los enlaces a Brújula de Guía y Más tienen espacio propio, sin montarse sobre el texto.

Pruebas: `npm test` 72/72; Chromium 320/390/900/1440 px, elección USD y Warren, recarga, omisión, offline y ausencia de superposiciones; Gradle build y Lint correctos. APK 0.9.1 firmada con la misma clave de depuración que 0.9.0. Android físico y GitHub Pages visual pendientes de revisión del usuario; Drive real sigue diferido.

APK 0.9.1: 134/134 recursos del shell v64 incluidos, seis fuentes críticas idénticas a las del repositorio, firma válida, versionCode 2, SHA-256 `daf14d105f2c3a4b262824a6286717927a45bd28dc8ae8e332060654f7fc3bfc`.

GitHub confirmó `main` en `e619d7b`; la APK descargada del repositorio coincide en SHA-256 y el flujo «Verificar SALDO» terminó con éxito. La URL de Pages no se comprobó visualmente desde este entorno; abrirla en el dispositivo sigue siendo parte de la revisión.

## Corrección durante revisión

Por solicitud del usuario se trasladó el mensaje «Guardado en este dispositivo» al bloque Guardado de Más. El aviso flotante de ese éxito se oculta; los avisos de error y borrador continúan. El ojo del sidebar quedó a la izquierda y se redujo a 40×40 px, sin cambiar el control móvil de Más.

Pruebas: 72/72; Chromium aislado a 390/900/1440 px con fondo sintético CRC 5 000, ocultación/restauración del importe y ausencia del aviso flotante; Gradle build y Lint correctos. APK 0.9.2, versionCode 3, 134 recursos incluidos, misma firma de actualización y SHA-256 `25c147c42677989291244027184003235d520711589066aefe4a7c85818a8ede`.

Publicación verificada: `main` en `6a21583`, APK descargada de GitHub con SHA-256 idéntico y flujo «Verificar SALDO» concluido con éxito. El usuario aprobó esta corrección el 03/12/2026 con «Continuemos». La ejecución física en Android y la vista Pages siguen sin evidencia de este entorno.

## Corrección del cierre educativo — en revisión

La última pantalla presenta Brújula como un espacio educativo para quien aún no tiene estrategia: explica que permite conocer herramientas, comparar perfiles y probar escenarios antes de elegir. El selector inmediato de perfil se retiró. «Empezar en SALDO» cierra la guía; «Conocer Brújula» abre la introducción, incluso si había otra pestaña guardada, sin sobrescribir la simulación persistida. No se crean fondos ni ingresos.

Pruebas: `npm test` 72/72, `node --check` de app/onboarding/compass/SW y `git diff --check`; Chromium aislado 390/900 px con escenario guardado en Distribución: intro visible, selector ausente, pestaña persistida intacta, recarga offline correcta y cero errores JS. Gradle `:app:assembleDebug :app:lintDebug` correctos. APK 0.9.3, versionCode 4, firma igual a 0.9.2, 133/133 recursos del shell v66 idénticos, SHA-256 `b54a749c384be3392c3be5e3d0b3c7b7555f3a9924ff57d0f1f058e516c8beaf`. Prueba en teléfono físico y revisión visual de Pages pendientes.

Publicación: `main` confirmó `ab3da5e`; la APK descargada del repositorio coincide en SHA-256 y el flujo «Verificar SALDO» terminó correctamente. La URL de Pages devolvió 403 desde este entorno; su revisión visual queda pendiente en el dispositivo del usuario.
