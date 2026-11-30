Failed to create stream fd: Operation not permitted
Failed to create stream fd: Operation not permitted
Failed to create stream fd: Operation not permitted
# SALDO

Aplicación de presupuestos en HTML, CSS y JavaScript Vanilla. Versión preliminar 0.9.0: fases 0, 1A, 1B, 2A, 2B, 3 y módulos 4A/4B/4C y privacidad visual de 4D del documento maestro.

## Ejecutar

Requiere Node.js 20 o posterior. En este directorio:

```sh
npm start
```

Abrí `http://localhost:4173/` en Firefox o cualquier navegador moderno. **No abras `index.html` directamente**: la dirección `file://` impide cargar los módulos de la aplicación. En Linux también podés iniciar servidor y Firefox con un solo comando desde esta carpeta:

```sh
./iniciar-saldo.sh
```

Si ya hay un servidor SALDO activo, el iniciador solo abre una pestaña. Cuando inicia el servidor, dejá abierta esa terminal mientras usás la app. Para pruebas de dominio:

```sh
npm test
```

Después de una carga completa desde `localhost`, el service worker permite volver a abrir la app sin conexión desde ese mismo origen; los datos viven en IndexedDB de ese origen y navegador. Los datos de un navegador no aparecen automáticamente en otro: usá **Más → Descargar JSON** e **Importar JSON** para trasladarlos. Conservá un JSON fuera del navegador: borrar datos del sitio puede eliminar el estado local. Los respaldos no están cifrados. El archivo vinculado requiere permiso vigente y solo se actualiza mientras la app esté abierta. La carpeta `tests/` usa datos sintéticos.

En **Más → Activar modo avanzado** aparecen límites recurrentes en Presupuestos y las estadísticas. Los límites observan gastos, no mueven dinero entre fondos. Las devoluciones se atribuyen a la fecha efectiva; editar una base histórica recalcula arrastres posteriores y registra la corrección.

En **Más → Planificación** podés crear metas, deudas y recurrencias. Una meta vinculada muestra el disponible de su fondo; una meta independiente lleva aportes virtuales. Los pagos de deuda pueden modificar una cuenta vinculada, pero el principal no cuenta como consumo. Los vencimientos recurrentes quedan pendientes hasta que los confirmés; también podés editar o saltar uno. El proceso ocurre al abrir o usar SALDO, mientras la página está activa.

En **Más → Distribución de ingresos** podés repartir un ingreso registrado en una cuenta entre fondos y metas independientes de la misma moneda. Los porcentajes deben sumar 100 %. La distribución crea aportes virtuales y puede revertirse si no se retiró parte de ellos; el saldo real de la cuenta no cambia al repartir ni al revertir.

**Planificación** tiene acceso directo en la navegación lateral y en la barra inferior del móvil. En **Movimientos → Buscar en todo SALDO** podés encontrar cuentas, fondos, metas, deudas, categorías y movimientos por nombre o concepto.

En **Más → Importar CSV** podés añadir ingresos y gastos simples a una cuenta. SALDO muestra una vista previa, permite elegir las columnas y señala posibles duplicados; los omite por defecto. Un error en cualquier fila detiene toda la importación. Acepta fechas `AAAA-MM-DD` y `DD/MM/AAAA`, y cantidades con signo si el CSV no incluye una columna de tipo. El CSV no conserva todas las relaciones de SALDO; para restauración completa usá JSON.

En **Más → Borrar datos locales…** podés vaciar SALDO en este navegador. La app exige escribir `BORRAR` antes de eliminar cuentas, movimientos, borradores, historial de recuperación, preferencias y copias pendientes de Drive. Esta acción no se puede deshacer; descargá un JSON antes si querés conservar los datos. No borra archivos ya descargados ni copias remotas.

El respaldo opcional en Google Drive se configura en **Más**. La app sigue funcionando sin Google; para usar Drive se necesita un client ID OAuth web propio y un origen autorizado. La cola local y la hora de confirmación remota se muestran por separado. Consultá [la guía de configuración](docs/DRIVE_SETUP.md). La conexión real queda pendiente de probar con una cuenta configurada.

El documento maestro reserva la fase 5A para un tutorial breve dentro de la app y un manual completo en texto/Markdown, preparado para maquetarlo después como PDF institucional.

## Versión web

La carpeta raíz se puede publicar directamente como sitio estático en GitHub Pages; `.nojekyll` evita el procesamiento de Jekyll. No requiere compilación ni dependencias de ejecución. Al habilitar Pages, elegí la rama `main` y la carpeta `/ (root)`.

El sitio publicado tiene un origen distinto de `localhost`, por lo que aparece vacío al abrirlo por primera vez. Para llevar tus datos: en la instalación local usá **Más → Descargar JSON**; en la versión web usá **Más → Importar JSON** y comprobá los saldos. Guardá el archivo en un lugar privado y no lo subás al repositorio. La privacidad visual de **Más → Privacidad visual** oculta las cantidades de resúmenes y listas durante la sesión actual; no cifra IndexedDB ni los respaldos y los campos de edición muestran el valor al abrirlos. Google Drive, si se activa, necesita registrar la URL publicada como origen autorizado en el cliente OAuth.
