# Publicación aprobada y APK de prueba — 03/12/2026

Destino publicado por autorización del usuario: `sfreminvillei/saldo`, rama `main`. Base remota verificada antes de publicar: `2a16a11`; la versión aprobada I10 parte de esa base y se incorporó sin force push. El repositorio `saldo-preview` conserva las ramas de revisión.

GitHub confirmó `main` en `f823a56` tras el push y el flujo «Verificar SALDO» terminó con éxito. La APK descargada desde GitHub coincide en SHA-256 con la compilada. La URL de Pages responde con bloqueo de red 403 desde este entorno; queda pendiente abrirla en un dispositivo externo y comprobar su actualización visual.

Se añadió un proyecto Android sin dependencias de ejecución adicionales. La WebView carga `index.html`, módulos, estilos y recursos del mismo árbol web desde los assets internos mediante HTTPS local. El almacenamiento IndexedDB de la APK está separado del navegador. El selector de Android permite importar archivos y exportar JSON/CSV por bloques al destino elegido; el flujo web original se conserva. La APK de prueba lleva el icono del Design Kit y firma de depuración.

## Evidencia

- `npm test`: 71/71, incluida una prueba nueva de exportación Android por varios bloques.
- `node --check` de los JS modificados y `git diff --check`: correctos.
- Gradle `:app:assembleDebug`: correcto; APK `io.github.sfreminvillei.saldo`, versión 0.9.0, Android 8.0+.
- Gradle `:app:lintDebug`: correcto; quedan dos advertencias conocidas (targetSdk 34 y JavaScript necesario para los módulos locales).
- `apksigner verify`: firma APK v2 válida; `unzip -t`: sin errores. Los 133 recursos declarados en `sw.js` están dentro de la APK; cuatro fuentes web críticas coinciden byte por byte.
- Ejecución en teléfono Android físico, importación/exportación física, rotación y funcionamiento offline de la WebView: **pendientes de revisión manual**. Google Drive real sigue diferido y no verificado, también en la APK.
- APK original de prueba 0.9.0 SHA-256: `d53ba24af59d42a17d2def1373de4077ba3f940a273f11bd16742bbb2af29206`. La APK actual 0.9.1 y su hash se registran en `REPORTE-INICIO-GUIADO.md`.

## Revisión manual

1. Instalar la APK en otro Android compatible y abrir SALDO con el teléfono sin conexión.
2. Crear un fondo de prueba, cerrar y reabrir la app; comprobar que el fondo permanece y que no aparece en el navegador habitual.
3. Exportar un JSON desde Más, elegir una carpeta del teléfono y comprobar que el archivo existe; probar la importación solo con datos sintéticos.
4. Rotar el teléfono, cambiar apariencia y recorrer Inicio, Fondos, Movimientos y Más.
5. Abrir GitHub Pages, recargar y comprobar la versión aprobada; la propagación de Pages puede tardar unos minutos.

La firma de depuración de esta APK puede diferir de builds futuros. Antes de desinstalarla o instalar una APK de firma distinta, guardar un respaldo JSON. No se incluyen datos financieros de usuarios ni claves de firma en Git.
