# Continuar SALDO en Codex Cloud

El repositorio canónico es `https://github.com/sfreminvillei/saldo`. Esta guía describe el arranque remoto cuando la aplicación esté lista para la transición. El documento maestro versionado está en [`PLAN_CODEX_SALDO_V3_VANILLA.md`](PLAN_CODEX_SALDO_V3_VANILLA.md); `STATUS.md` y `FEATURE_MATRIX.md` indican el punto de continuación. No depender de rutas absolutas de la computadora local.

## Entorno

- Seleccionar **Work in → Cloud**. En el entorno predeterminado se puede pedir a Codex que haga checkout de `sfreminvillei/saldo` si aparece entre los repositorios de la cuenta GitHub conectada; un entorno reutilizable publicado es opcional. Si la aplicación GitHub de Codex usa repositorios seleccionados y `saldo` no aparece, añadirlo a sus permisos. La conexión GitHub del chat local no prueba por sí sola que el checkout Cloud funcione.
- Se requiere Node.js 20.11 o posterior (Node 22+ recomendado). No hay dependencias npm de ejecución ni paso de compilación. Comando de verificación: `npm test`. Para vista previa: `npm start` y abrir el puerto 4173 de la tarea.
- No configurar variables de entorno ni secretos para el modo local. Drive es opcional y su client ID público se configura desde la interfaz; no poner tokens ni datos financieros en Git, logs o prompts.
- El sitio actual se publica con GitHub Pages desde `main` y la raíz. `netlify.toml` prepara publicación estática desde la raíz sin compilación; todavía no existe un despliegue Netlify conectado o verificado.

## Primer control remoto

1. Comprobar que el checkout contiene este archivo, `AGENTS.md`, `STATUS.md` y la última revisión de `main`.
2. Ejecutar `node --version` y `npm test`; registrar resultado real.
3. Abrir la app en la vista previa de Cloud y comprobar que carga desde HTTP. No usar `file://`.
4. Hacer una modificación documental pequeña en una rama de prueba, revisar el diff y abrir un PR. No fusionar ni publicar esa prueba automáticamente.

## Flujo de desarrollo

- Sincronizar `main` antes de iniciar una nueva rama; comprobar estado y cambios pendientes. Una tarea de Cloud trabaja en su propio espacio de trabajo.
- Leer `AGENTS.md`, `STATUS.md`, la sección relevante del plan y los módulos afectados. Evitar releer todo el repositorio en cada sesión.
- Para cambios de dominio o persistencia, añadir pruebas que comprueben invariantes y ejecutar `npm test`; para UI, comprobar el flujo en navegador y registrar lo que realmente se verificó en `docs/TEST_REPORT.md`.
- Crear commits descriptivos y PR para cambios significativos. No usar `force push`. La publicación de `main` actualiza GitHub Pages; pedir autorización antes de fusionar o publicar una nueva versión si no fue otorgada para esa iteración.
- `.github/workflows/verify.yml` ejecuta `npm test` y el benchmark sintético en PR y al actualizar `main`; comprobar el resultado de CI antes de fusionar. El benchmark solo verifica consistencia, no impone un tiempo idéntico en todas las máquinas.
- Si se trabaja localmente después de fusionar en Cloud: con el árbol limpio, `git switch main` y `git pull --ff-only`. El checkout local necesita su propia autenticación y red; la conexión del plugin GitHub no habilita automáticamente `git push` en la terminal.
- En este equipo, `git` funciona pero `gh` no está instalado y `git push --dry-run` confirmó que faltan credenciales HTTPS en la terminal. No instalar `gh` ni repetir el inicio de sesión solo para abrir un trabajo en Cloud: el acceso al repositorio desde Cloud se comprueba allí. Para sincronizar commits locales, usar un método autenticado explícito o el conector GitHub tras revisar el árbol; no copiar tokens al chat.

## Prompt breve para la primera tarea en Cloud

> Trabajá en `sfreminvillei/saldo`. Leé `AGENTS.md`, `STATUS.md`, `FEATURE_MATRIX.md` y la sección pendiente de `docs/PLAN_CODEX_SALDO_V3_VANILLA.md`. Verificá `node --version` y `npm test`. Confirmá que el checkout y la vista previa HTTP funcionan. Documentá los resultados reales y proponé el siguiente módulo sin cambiar datos financieros ni publicar `main`.
