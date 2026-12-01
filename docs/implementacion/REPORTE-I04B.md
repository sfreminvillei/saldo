# I04B — Fondos, movimientos, Más y formularios (01/12/2026)

## Cambios

- El usuario aprobó I04A tras revisarla en teléfono. Señaló que el selector de fecha del formulario de gasto sobresalía respecto de los demás campos; esa corrección se incorporó en I04B.
- Fondos más compactos, movimientos en tarjetas individuales, Más en tarjetas modulares de dos columnas cuando hay espacio y una columna en móvil, y botones principales redondeados. Se utilizaron los tokens de los cuatro temas oficiales, sin recursos nuevos.
- El formulario de gasto y otros formularios de dinero muestran una indicación breve antes de sus campos. Todos los campos, acciones y validaciones existentes permanecen. El input de fecha y los demás controles usan ancho máximo del contenedor y ancho mínimo cero para evitar el desbordamiento nativo en Safari móvil.
- Shell offline v43: 34 archivos, 534 503 bytes sin comprimir. No existe límite fijo.

## Verificación

- `npm test`: 49/49. `node --check` de `src/app.js` y `sw.js`, `git diff --check`: correctos.
- Chromium aislado a 320, 390, 768 y 1440 px: el borde derecho del campo Fecha coincidió con Cantidad en cada ancho; Más no desbordó. Se inspeccionaron capturas de formulario claro/oscuro, Más y Movimientos a 390 px. Esta prueba no sustituye la verificación en Safari físico.
- En origen sintético: fondo ₡100, gasto ₡25, edición a ₡20, cancelación de una nueva edición y recarga: disponible ₡80. La privacidad enmascaró el importe de Movimientos. Cuentas, Planes, Búsqueda, Distribución y Guía abrieron sin errores JS.
- En origen aislado distinto, shell v43 controló la página y reabrió Registrar y el formulario sin servidor.

## Revisión pendiente

- Comprobar en Safari del teléfono el ancho de Fecha, el desplazamiento del diálogo y las acciones Guardar/Cancelar; alta/edición/cancelación con datos sintéticos; tarjetas de fondos y movimientos; accesos de Más y respaldos; cuatro apariencias. No se tocaron los ajustes pendientes del signo de colones ni del logotipo.

## Corrección solicitada tras la revisión en iPhone (01/12/2026)

- Safari seguía mostrando Fecha más ancha que los demás campos. Se añadió un contenedor que define el borde y limita el ancho del selector nativo sin sustituirlo; el alto exterior ahora coincide con los demás controles. La verificación en Safari físico continúa pendiente.
- El anillo ya incluía los gastos sin categoría en el cálculo, pero su único porcentaje representaba la categoría mayor. Ahora muestra el total bruto y un desglose de todas las categorías, incluida «Sin categoría»; el cálculo financiero no cambió.
- Se quitó «Ocultar cantidades» de la barra superior. La misma acción permanece en Más. Entre 701 y 1000 px la navegación se compactó en una fila.
- `npm test`: 49/49; `node --check` de app y SW, `git diff --check`: correctos. Chromium aislado en 4199: Fecha y Cantidad con igual borde exterior a 320/390/768/1024/1440 px, sin desbordamiento ni errores JS. Navegación de una fila a 701/768/844/1000/1024 px. Fondo y gasto sintéticos sin categoría: el anillo y desglose mostraron ₡20 y 100,0 %; privacidad desde Más ocultó los gráficos. Origen aislado 4200: SW v44 controló y reabrió Registrar y Fecha sin conexión. Shell: 34 archivos, 535 559 bytes sin comprimir, sin límite fijo.
- Sigue **EN_REVISION**. El usuario debe comprobar Fecha en Safari vertical y horizontal, barra superior horizontal, desglose con gastos categorizados y sin categoría, y control de privacidad en Más. No se inicia I05 hasta la aprobación.

## Segunda corrección solicitada (01/12/2026)

- Por instrucción expresa del usuario, la vista horizontal vuelve a una barra lateral con los destinos separados y «Ocultar cantidades» al final. El Aldo estático original de cada tema procede del kit corregido (copias SVG con SHA-256 idéntica). La animación de Aldo continúa reservada para I06. El logo vertical permanece en la bienvenida y aparece al final de Más; se quitó de la navegación móvil. Esta decisión del usuario sustituye para esta revisión la navegación superior prevista en el kit.
- El gráfico de Inicio se muestra incluso sin fondos; presenta los gastos del mes por moneda sin mezclar monedas y el importe bruto en el centro. Cuando un gasto no tiene categoría, figura como «Sin categoría» y el importe cambia al editar o añadir gastos. El dominio financiero no cambió. Un gasto sigue necesitando fondo o cuenta para guardarse.
- Los importes muestran los códigos ISO `CRC`, `USD` y `EUR` para mantener una tipografía uniforme; no se modificaron unidades menores, cálculo ni exportación. Se añadió una aserción de formato CRC.
- `npm test`: 49/49; sintaxis y diff correctos. Chromium aislado 4201: barras y temas a 390/701/844/1024/1440 px sin desbordamiento ni errores JS; gasto sintético CRC 12,50 sin categoría apareció en gráfico, la privacidad lateral ocultó gráficos y el logo apareció en Más. SW v45 controló y recargó Inicio/Más sin conexión. Shell: 39 recursos, 540 081 bytes sin comprimir, sin límite fijo. Safari físico, teclado, zoom y flujos completos quedan para revisión manual. I04B permanece **EN_REVISION**.

## Tercera corrección solicitada y elección del usuario (01/12/2026)

- El usuario eligió expresamente que el anillo represente gasto bruto del mes frente a lo asignado en fondos de la misma moneda. El desglose por categorías permanece debajo. Con un fondo CRC 30.000 y gasto CRC 3.000 sin categoría, el anillo muestra 10 % y el desglose «Sin categoría» 100 %. Si no hay fondos asignados, el gráfico informa que falta referencia, sin inventar un porcentaje. No se cambió el cálculo del dominio.
- Se quitó Aldo de la barra lateral. La marca vertical al final de Más se alineó a la izquierda y recibió «Tu dinero, con claridad.»; se conservan los archivos oficiales para fases posteriores. El código de moneda y el importe del anillo ocupan líneas separadas para evitar cortes de dígitos.
- En la anchura horizontal del iPhone, Registrar usa dos columnas con la tercera tarjeta a lo ancho, la lista de gasto diario usa una columna y las acciones de categorías pasan a otra fila cuando la tarjeta es estrecha.
- `npm test`: 49/49; sintaxis/diff correctos. Chromium aislado 4202/4203: 390/701/844/1024/1440 px sin desbordamiento; botones de Registrar sin corte, categoría «Comida» con Editar/Archivar dentro de la tarjeta, anillo 10 % para CRC 3.000/30.000, marca en Más y sin marca lateral. SW v46 reabrió Inicio y Más sin conexión. Shell: 35 recursos, 539 787 bytes. Safari físico, teclado, zoom y revisión visual completa siguen pendientes. I04B continúa **EN_REVISION**.

## Cuarta corrección solicitada (01/12/2026)

- La barra lateral se fijó al viewport para que el scroll del contenido no la desplace. La columna de contenido conserva su espacio en la cuadrícula; en móvil se mantiene la navegación inferior.
- Privacidad usa un ojo compacto de 44 px, abierto al mostrar y tachado al ocultar, con `aria-label`, `aria-pressed` y foco. En vertical aparece dentro de la tarjeta «Privacidad visual» de Más; no se añadió un control flotante sobre el contenido.
- La marca vertical al final de Más está alineada a la derecha; el eslogan queda centrado bajo el ancho de la marca.
- `npm test`: 49/49; sintaxis y diff correctos. Chromium aislado 4204 a 390/844/1440 px: barra fija tras desplazar hasta el final, contenido en su columna, ojo alterna estado, móvil sin desbordamiento, marca/eslogan alineados; capturas inspeccionadas. SW v47 abrió Más sin conexión. Shell: 35 recursos, 541 674 bytes sin comprimir. Safari físico, teclado, zoom y revisión de cuatro temas siguen pendientes. I04B continúa **EN_REVISION**.
