# APK de prueba de SALDO

`app/` envuelve el mismo HTML, CSS, JavaScript y recursos de este repositorio en una WebView. Los archivos se sirven desde una URL HTTPS interna del paquete (`appassets.androidplatform.net`); no hace falta un servidor ni conexión para abrir la app. IndexedDB queda dentro de los datos locales de Android, separado de GitHub Pages y de otros navegadores.

Para generar una APK de prueba se necesita JDK 17 o posterior, Android SDK Platform 35, Build Tools 35.0.0 y Gradle 8.7. Desde esta carpeta:

```sh
./gradlew :app:assembleDebug
```

El resultado es `app/build/outputs/apk/debug/app-debug.apk`. El proyecto copia en el build los recursos web de la raíz; no hay que editar una segunda versión de la interfaz. La APK de prueba publicada está en `../downloads/SALDO-Android-prueba.apk`.

La APK usa la firma de depuración local. Una compilación realizada en otra máquina normalmente tendrá otra firma; antes de desinstalar o cambiar de firma, exportá un respaldo JSON desde **Más → Respaldo y recuperación**. La instalación desde cero no toma los datos del navegador ni de GitHub Pages. El respaldo real de Google Drive no ha sido validado en Android.
