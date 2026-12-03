# SALDO

## Manual de uso y referencia editorial

**Edición de trabajo · 3 de diciembre de 2026**

**Aplicación web de finanzas personales · idioma español · moneda inicial CRC**

Este texto está preparado como base para un futuro PDF institucional. Describe las funciones implementadas en la copia local de desarrollo posterior a la versión preliminar 0.9.0. Antes de publicar una edición final, revisar cada pantalla, añadir capturas verificadas y actualizar los límites conocidos.

---

## 1. El principio de SALDO

SALDO ayuda a responder tres preguntas distintas:

1. **¿Dónde está mi dinero?** Una **cuenta** refleja efectivo, banco, ahorro o crédito. Su saldo se calcula a partir del saldo inicial y los movimientos vinculados.
2. **¿Para qué lo reservé?** Un **fondo** es una asignación virtual para un propósito. Su disponible cambia con aportes, retiros, transferencias entre fondos, gastos y devoluciones.
3. **¿Cuánto quiero gastar?** Un **límite** observa gastos durante períodos. Es una regla de análisis; no almacena dinero ni transfiere saldos.

Una compra vinculada a cuenta y fondo se registra una vez. Reduce el saldo real de la cuenta y el disponible virtual del fondo. Esas dos vistas no se suman. Añadir una cantidad a un fondo tampoco crea un ingreso ni cambia una cuenta.

SALDO funciona sin cuenta bancaria conectada, sin cuenta obligatoria de usuario y sin servidor propio. Los datos se guardan en el navegador mediante IndexedDB. El modo simple permite empezar con fondos y gastos sin registrar cuentas reales.

## 2. Primeros pasos

1. Abrí SALDO por HTTPS, en la APK Android o mediante `npm start` y `http://localhost:4173/`. La apertura directa de `index.html` con `file://` no permite iniciar los módulos.
2. En un dispositivo nuevo y sin datos aparece una bienvenida guiada: elegí la moneda general, recorré los seis pasos de la guía o tocá **Omitir guía**. La última pantalla invita a conocer Brújula como espacio educativo si aún no tenés una estrategia; podés empezar en SALDO o leer sobre los perfiles y probar escenarios antes de elegir. Visitar Brújula no crea fondos ni registra ingresos.
3. En **Más → Primeros pasos** podés volver a leer la guía cuando quieras. La moneda general se puede cambiar después en **Más → Moneda predeterminada**, sin convertir datos existentes.
4. Creá un fondo en **Presupuestos** con nombre, cantidad inicial y moneda. La cantidad puede ser cero.
5. Si querés seguir el saldo de efectivo o banco, abrí **Más → Cuentas reales** y creá una cuenta. El saldo inicial es una corrección de apertura, no un ingreso ficticio.
6. Registrá un gasto desde el fondo o la cuenta. Elegí ambos cuando el pago deba afectar el saldo real y el presupuesto virtual.
7. Descargá un respaldo JSON desde **Más** y conserválo fuera del navegador.

### Ejemplo breve

Una cuenta tiene ₡100 000. Creás un fondo *Comida* con ₡30 000 asignados. La cuenta sigue en ₡100 000 porque la asignación del fondo es virtual. Al registrar una compra de ₡5 000 en esa cuenta y ese fondo, la cuenta pasa a ₡95 000 y el fondo muestra ₡25 000 disponibles. No hay ₡120 000 de dinero: los saldos responden preguntas diferentes.

## 3. Navegación

- **Inicio** reúne fondos, cuentas, actividad reciente y próximos vencimientos.
- **Presupuestos** contiene fondos y, en modo avanzado, límites de gasto.
- **Planificación** contiene metas, deudas y recurrencias.
- **Movimientos** muestra la actividad y sus filtros. La búsqueda universal permite encontrar entidades y conceptos.
- **Más** reúne guía, cuentas, distribución, categorías, reportes avanzados, apariencia, guardado, respaldos, Drive y borrado local.

En escritorio se usa una barra lateral. En pantallas pequeñas se presenta una barra inferior. La navegación cambia de pantalla; no modifica los datos.

## 4. Fondos: dinero reservado por propósito

Cada fondo tiene nombre, moneda, color, icono y cantidad inicial. Su **asignación vigente** es la cantidad inicial más aportes y transferencias recibidas, menos retiros y transferencias enviadas. Su **gasto neto** es gasto bruto menos devoluciones. El **disponible** es asignación vigente menos gasto neto.

Podés añadir fondos o retirar asignación sin alterar una cuenta bancaria. Para mover asignación de un fondo a otro, usá **Transferir**; ambos fondos deben tener la misma moneda. El historial muestra los movimientos. Un gasto real puede dejar el fondo en déficit, que SALDO muestra de forma explícita.

Una devolución vinculada a un gasto reduce el gasto neto. No puede superar la compra o línea original. Si una compra se dividió en líneas, cada línea puede apuntar a un fondo distinto; la cuenta recibe un solo cargo por el total.

### Ejemplo de cálculo

Fondo inicial ₡100 000 + aporte ₡20 000 − retiro ₡10 000 = ₡110 000 asignados. Gasto ₡30 000 − devolución ₡5 000 = ₡25 000 netos. Disponible: **₡85 000**. Consumo: **22,73 %** de la asignación vigente.

## 5. Cuentas: saldo real

Una cuenta representa un lugar donde se encuentra dinero o una obligación registrada: efectivo, banco, ahorro o crédito. El saldo inicial, ingresos, gastos, devoluciones, ajustes, transferencias entre cuentas y pagos de deuda vinculados determinan el saldo mostrado. Un saldo negativo se indica con su signo.

Los ingresos reales se registran en una cuenta. Una **transferencia entre cuentas** resta en el origen y suma en el destino sin crear ingreso ni gasto de consumo. Un **ajuste de saldo** corrige una diferencia explícita; no se clasifica como compra.

Los movimientos sin cuenta siguen apareciendo en el gasto general y pueden afectar un fondo, pero no cambian ningún saldo bancario. Si más tarde vinculás una cuenta a un movimiento existente, revisá el efecto en su saldo.

SALDO no se conecta automáticamente con bancos y no comprueba el saldo contra una entidad financiera.

## 6. Registrar y revisar movimientos

**Gasto** registra una compra. La cantidad debe ser positiva; el concepto es obligatorio. Se puede elegir fecha, fondo, cuenta y categoría. En una compra dividida, las líneas deben sumar exactamente el total y la cuenta se carga una sola vez.

**Devolución** devuelve parte de un gasto vinculado. Se registra en su fecha efectiva y modifica la cuenta o fondo que corresponda. **Aporte** y **retiro** cambian la asignación virtual de un fondo. **Ingreso** aumenta una cuenta real. **Ajuste** cambia el saldo real con una razón explícita. Esas acciones tienen efectos distintos y deben elegirse según lo que ocurrió.

En **Movimientos** podés buscar, filtrar, editar y eliminar con confirmación. Revisá la vista previa de impacto antes de guardar. Cuando una operación tiene dependencias, SALDO valida su integridad antes de aceptar cambios. El borrado de una compra con devoluciones o de una distribución con aportes vinculados puede requerir resolver esas relaciones primero.

## 7. Categorías y límites

Las categorías clasifican gastos. En modo avanzado pueden tener subcategorías. Archivar una categoría conserva las referencias históricas.

Un límite define cantidad, moneda, frecuencia, fecha inicial, categorías y cuentas observadas. Puede ser semanal, mensual o anual. Cada período tiene inicio incluido y fin excluido. El día 31 se ajusta al último día cuando un mes es más corto y recupera el ancla al mes siguiente.

El límite puede no arrastrar saldo, arrastrar solo sobrante o arrastrar sobrante y déficit. Los períodos históricos conservan la regla aplicada. Editar los próximos períodos no reescribe el pasado; **Corregir base** cambia un período histórico con registro de auditoría y recálculo de arrastres posteriores.

El gasto se atribuye a la fecha del movimiento; una devolución usa su propia fecha. Una compra puede aparecer en dos límites con filtros solapados. Por eso SALDO no suma límites como si fueran dinero disponible.

La ficha de un límite activo muestra una **referencia diaria**: disponible positivo dividido entre los días que quedan, contando hoy. Redondea hacia abajo a la unidad menor para no sugerir más de lo permitido. Es una ayuda de planificación, no dinero extra ni un pronóstico del gasto real. Con límite agotado o en déficit, muestra cero como referencia de gasto adicional.

## 8. Metas, deudas y recurrencias

Una **meta vinculada** lee el disponible de un fondo existente. No crea otra asignación. Una **meta independiente** conserva aportes y retiros virtuales propios; esos movimientos no cambian cuentas. La fecha objetivo es opcional.

Una **deuda** registra si debés o te deben una cantidad principal, contraparte y pagos parciales. Los pagos vinculados a una cuenta cambian su saldo. El principal y sus pagos no se presentan como gasto o ingreso de consumo. SALDO no calcula intereses ni amortizaciones automáticas.

Una **recurrencia** prepara vencimientos de ingreso o gasto según una frecuencia y fecha ancla. Cada ocurrencia aparece como **pendiente**; todavía no cambia saldos. Podés editar o saltar ese vencimiento, o confirmarlo para crear el movimiento una sola vez. Los vencimientos se generan al abrir o usar la app, sin promesa de ejecución en segundo plano o notificaciones universales. Editar la plantilla cambia los futuros pendientes, no los pagos confirmados.

## 9. Distribuir ingresos

Primero registrá el ingreso en una cuenta real. En **Más → Distribución de ingresos**, elegí ese ingreso y asigná porcentajes a fondos o metas independientes de la **misma moneda**. Deben sumar exactamente 100 %. SALDO muestra el reparto antes de confirmarlo y asigna los céntimos restantes con una regla determinista. Cada ingreso admite una distribución activa.

Ejemplo: ingreso de ₡100 000, 60 % a Casa y 40 % a Viaje. La cuenta recibe ₡100 000 una vez; los fondos muestran ₡60 000 y ₡40 000 virtualmente asignados. Revertir la distribución quita esos aportes sin eliminar el ingreso, siempre que no existan retiros dependientes que lo impidan.

Si hay al menos cinco destinos de la misma moneda, el formulario permite **probar la plantilla 55 / 5 / 10 / 15 / 15**. Usa los primeros cinco destinos y permite cambiar cada nombre y porcentaje antes de guardar. Es solo un punto de partida; no constituye una recomendación financiera universal.

### Brújula financiera

Desde **Más → Brújula financiera**, comenzá por la explicación de los métodos. **Distribución de ingresos** permite comparar proporciones con un ingreso hipotético y ajustar un escenario hasta sumar 100 %. **Calcular autonomía** estima una reserva y un patrimonio objetivo con supuestos editables. Las cifras de ejemplo no leen ni cambian tus saldos.

Tras una vista previa, podés crear fondos vacíos desde la distribución o metas independientes desde la autonomía. Crear esos destinos **no registra un ingreso ni un aporte**. Para usar los porcentajes con dinero recibido, registrá primero un ingreso real en una cuenta y revisá la distribución antes de confirmarla. Los resultados son escenarios educativos, no asesoría financiera ni garantías.

## 10. Estadísticas y búsqueda

En modo avanzado, los reportes muestran gasto bruto, devoluciones y gasto neto por período, cuenta, categoría y moneda. Incluyen distribución por categoría y tendencia de seis meses. La tabla textual acompaña los gráficos. Las monedas se muestran por separado; SALDO no inventa tasas de cambio.

La proyección lineal del gasto neto solo aparece cuando hay al menos siete días transcurridos, gastos en dos fechas distintas y el período todavía no termina. Es una estimación aritmética señalada como tal, no un movimiento contabilizado.

La búsqueda universal encuentra nombres y conceptos de cuentas, fondos, planes, categorías y movimientos. Los resultados apuntan a sus pantallas correspondientes.

## 11. Guardado, respaldo y recuperación

**Automático:** cada operación confirmada se guarda en IndexedDB. SALDO muestra «Guardado» después de completarse la escritura local.

**Manual:** los cambios quedan como borrador recuperable en el navegador hasta elegir **Guardar ahora**. Podés descartar el borrador o exportarlo como recuperación. Un borrador no se incluye en el respaldo automático de Drive. Dos pestañas pueden entrar en conflicto; SALDO avisa y conserva la opción de exportar antes de recargar.

**JSON:** conserva la estructura completa de SALDO. Descargá copias periódicas, especialmente antes de cambiar de navegador, borrar datos del sitio o importar. La importación valida la copia, presenta una vista previa y requiere confirmar el reemplazo. Los archivos JSON actuales **no están cifrados**; guardalos en un lugar privado. Un CSV no sustituye al JSON.

**Recuperación:** después de importar, **Restaurar copia previa** muestra la versión local anterior para que puedas revisarla y confirmarla. **Deshacer último cambio** revierte el último cambio confirmado cuando aún está disponible. En Más podés eliminar un fondo, cuenta, meta, categoría, límite, deuda o recurrencia incluso si tiene historial: SALDO enumera los registros afectados y exige escribir `BORRAR` antes de eliminarlos en una sola operación. Revisá esa lista; eliminar un elemento con relaciones puede cambiar otros saldos y reportes.

**CSV:** permite exportar movimientos para consulta. La importación admite ingresos y gastos simples, con mapeo de columnas, vista previa y aviso conservador de posibles duplicados. Una fila inválida detiene el lote completo. Las compras divididas y todas las relaciones internas requieren JSON para restauración completa.

**Archivo vinculado:** algunos navegadores permiten conceder permiso a un archivo para guardarlo mientras la pestaña está abierta. Firefox y otros navegadores pueden usar descarga e importación manual. SALDO no puede escribir arbitrariamente en el disco ni continuar guardando después de cerrar la app.

**Google Drive opcional:** requiere un client ID OAuth web propio y un origen autorizado. Las versiones confirmadas se envían como copias identificables; la cola local puede esperar mientras no haya conexión o token válido. No se suben borradores. Una divergencia entre dispositivos exige elegir explícitamente qué copia revisar o restaurar. No hay fusión simultánea automática. La integración está implementada y probada con simulaciones, pero todavía no se ha verificado con una cuenta Drive real. Consultá `docs/DRIVE_SETUP.md`.

Los datos guardados en `localhost`, GitHub Pages y otro dominio pertenecen a orígenes distintos. Para trasladarlos, descargá el JSON en el origen anterior, importalo en el nuevo y verificá los saldos. Nunca subás tu respaldo al repositorio Git.

## 12. Privacidad y límites de seguridad

**Ocultar cantidades** en la barra lateral o en Más enmascara valores de las vistas durante la sesión. Se reinicia al recargar; los formularios de edición muestran las cantidades. No es una contraseña, cifrado ni protección frente a quien tiene acceso al perfil del navegador.

El almacenamiento local y los respaldos JSON/Drive no están cifrados en esta edición. El sitio no necesita enviar datos financieros a un backend propio para operar localmente. Si activás Drive, tus respaldos se envían a Google por acción configurada. Mantené actualizado tu navegador y protegé el dispositivo y los archivos descargados.

**Borrar datos locales…** elimina el conjunto de datos y configuración de este navegador tras escribir `BORRAR`. También quita borradores y cola Drive locales. No elimina archivos descargados ni copias remotas. Descargá un JSON antes si necesitás conservar el historial.

## 13. Apariencia y accesibilidad

En **Más → Moneda predeterminada**, elegí qué moneda se preseleccionará al crear fondos, cuentas, límites, metas, deudas y recurrencias. SALDO comienza en **CRC** y también ofrece USD, EUR y monedas de Centroamérica y América Latina. La preferencia se guarda con tus datos; Brújula la usa solo si todavía no guardaste un escenario propio.

Cambiarla **no convierte importes ni cambia la moneda de registros existentes**. Cuentas, fondos, movimientos y reportes conservan sus monedas y se calculan por separado. COP, CLP y PYG se registran en unidades enteras; las otras monedas ofrecidas usan dos decimales. Si recibís o pagás en otra moneda, elegila en el registro nuevo y revisá siempre la cantidad antes de guardar.

Podés elegir entre cuatro apariencias oficiales, claras y oscuras. La opción «Seguir sistema» conserva la compatibilidad con preferencias anteriores. La app adapta la navegación a pantallas pequeñas. Los importes usan cifras tabulares y los estados importantes incluyen texto además de color. La meta de accesibilidad es WCAG 2.2 AA, pero la auditoría completa de lector de pantalla y otros criterios sigue pendiente.

La PWA puede funcionar sin conexión después de una primera carga completa por HTTP local o HTTPS y de que el service worker controle la página. La instalación y el comportamiento de archivo local dependen del navegador. Firefox real y dispositivos móviles físicos todavía requieren verificación específica.

## 14. Solución de problemas

**La página queda en «Cargando…» al abrir un archivo local.** Cerrá esa pestaña, ejecutá `npm start` en la carpeta del proyecto y abrí `http://localhost:4173/`, o usá la dirección HTTPS publicada. `file://` no es un origen compatible con esta app modular.

**El sitio publicado aparece vacío aunque tengo datos en localhost.** Son orígenes distintos. Exportá JSON desde el origen con datos, importalo en el nuevo y revisá cuentas, fondos y movimientos.

**No veo los límites ni estadísticas.** Activá el modo avanzado desde **Más**. Los fondos y movimientos son los mismos en ambos modos.

**Un ingreso no aparece para distribuir.** Verificá que se haya registrado como ingreso real en una cuenta y que haya al menos un fondo o meta independiente de la misma moneda.

**Un pago recurrente no cambió saldos.** El vencimiento está pendiente hasta que lo confirmés en **Planificación**.

**Drive no conecta.** Revisá el client ID web, la autorización del origen exacto y la sesión de Google. No pegues un client secret. La guía técnica de configuración está en `docs/DRIVE_SETUP.md`.

**El navegador indica conflicto o error de guardado.** No recargués antes de revisar el aviso. Exportá el borrador si está disponible; luego recuperá, descartá o recargá según el estado. Si el almacenamiento del sitio se borra, la recuperación depende del JSON o copia externa que conservaste.

## 15. Alcance de esta edición

SALDO es una implementación original en HTML, CSS y JavaScript Vanilla, inspirada en herramientas de presupuestos. No es un fork ni afirma equivalencia exacta con Cashew. No ofrece conexión bancaria, conversión implícita de monedas, interés automático, sincronización simultánea entre dispositivos, ejecución garantizada en segundo plano, biometría ni cifrado de respaldos en esta edición. La prueba real de Drive fue diferida por el usuario; esa conexión no está verificada. Firefox no estuvo disponible en el entorno de I10. Las comprobaciones físicas finales, de cuota llena y una auditoría WCAG completa siguen pendientes; no se afirma cobertura de esas plataformas o condiciones.

---

**Nota editorial para la futura maquetación:** confirmar versión, capturas reales, estados de accesibilidad y pruebas de compatibilidad; después incorporar portada, índice, jerarquía tipográfica, diagramas de cuenta/fondo/límite y anexos de respaldo sin incluir datos financieros personales.
