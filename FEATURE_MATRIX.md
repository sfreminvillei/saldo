# Matriz de funcionalidades

- Inicio guiado, corrección en revisión: el cierre invita a conocer Brújula como apartado educativo. Se puede empezar directamente en SALDO o abrir la introducción para comparar perfiles y probar escenarios sin elegir de inmediato. Una simulación guardada no se reemplaza; el uso posterior de plantillas sigue dentro de Brújula.
- Guardado y privacidad visual: Más → Guardado contiene la confirmación local; el aviso flotante de éxito se oculta, sin ocultar errores ni borradores. El ojo del sidebar está a la izquierda, mide 40 px y conserva su función de ocultar/mostrar importes; el control de Más sigue disponible en móvil.
- Primera visita: recorrido modal de bienvenida, elección persistente de moneda, seis pasos de la guía e invitación educativa a Brújula. Se puede omitir; no aparece sobre un conjunto con datos ni tras completarlo. Explorar Brújula no crea fondos ni movimientos automáticamente. La guía y el botón de Brújula siguen accesibles desde Más.
- Android: APK de prueba con la interfaz web y sus recursos dentro del paquete, IndexedDB local separado del navegador, importación mediante selector de archivos y exportación JSON/CSV mediante selector de destino. Compilación y firma verificadas; ejecución en teléfono físico y Google Drive real aún no comprobados.
- I10 aprobada por el usuario el 03/12/2026: moneda predeterminada configurable en Más, 19 códigos admitidos (COP/CLP/PYG sin decimales), nuevos formularios y Brújula; datos anteriores intactos. Validación integral con 70/70 pruebas, benchmark 10k, Chromium, accesibilidad básica, JSON, privacidad y actualización offline. Drive real diferido y no verificado; Firefox no disponible. Al cerrar I10 quedó LISTO_PARA_PUBLICAR; la publicación posterior se registra arriba. Ver `docs/implementacion/REPORTE-I10.md`.
- I09B aprobada con prueba real diferida por el usuario el 03/12/2026: OAuth `drive.file` con token en memoria, copias inmutables y cola atómica existentes; validación adicional de páginas repetidas, metadatos de carga y confirmación de versión. JSON local/remoto sin tope fijo. Simulaciones 67/67; cola offline en Chromium. Conexión real aún no verificada. Ver `docs/implementacion/REPORTE-I09B.md`.
- I09A aprobada por el usuario el 03/12/2026, checkpoint `2e5d6ac`.
- I09A en revisión: estado de copias en Más, vista previa de JSON validado, copia anterior recuperable tras importación y eliminación en cascada de siete tipos de entidad y movimientos con vista previa de impacto, `BORRAR` y Deshacer. 64/64 pruebas. Ver `docs/implementacion/REPORTE-I09A.md`.
- I08B en revisión: vista previa de fondos/metas desde Brújula, creación atómica sin saldo ni aportes, plantilla local para aplicar porcentajes con `distribution.apply` a un ingreso confirmado, validación de moneda/destinos y reversión existente. 59/59 pruebas. Ver `docs/implementacion/REPORTE-I08B.md`.
- I08A en revisión: Brújula nativa desde Primeros pasos/Guía con Inicio y Aprender unidos, siete modelos, anillo por categoría, comparación, reserva, patrimonio, proyección y JSON/CSV propios. Datos hipotéticos aislados de IndexedDB financiero; privacidad y offline verificados. 58/58 pruebas. Ver `docs/implementacion/REPORTE-I08A.md`.
- I07 aprobada: las cuatro ilustraciones oficiales permanecen intactas tras la expansión validada; Gasto diario muestra escala monetaria vertical, fechas, pico e importes exactos en lista, con privacidad y offline. 52/52 pruebas. I08A no iniciada. Ver `docs/implementacion/REPORTE-I07.md`.
EXT-D aprobada por el usuario: ilustraciones redistribuidas en Guía y Modo de uso; respaldo local y Drive comparten tarjeta e imagen; Gasto diario identifica fechas y pico con cuadrícula. Eje Y monetario solicitado para la siguiente fase autorizada. Cuatro apariencias, varios anchos, privacidad y offline comprobados; 52/52 pruebas. Ver `docs/implementacion/REPORTE-EXT-D.md`.

EXT-C en revisión: seis pasos de Guía ilustrados, cabecera compartida con Primeros pasos y composición responsiva de Planificación. Movimientos no recibe bloque ficticio. Sin cambios financieros; 52/52 y offline. Ver `docs/implementacion/REPORTE-EXT-C.md`.

EXT-B en revisión: Más muestra imágenes en Privacidad, Modo de uso, Cuentas, Planificación, Distribución, Categorías, Guardado, Apariencia, Respaldo, Drive y Tus datos; Primeros pasos conserva la imagen aprobada. Borrar datos no recibe imagen ambigua. Sin cambios de datos/controles; 52/52 y offline comprobado. Ver `docs/implementacion/REPORTE-EXT-B.md`.

Expansión editorial EXT-A aprobada: 30 WebP nuevos validados, 24 preparados para el mapeo vigente; sin cambios visuales ni funcionales. Vacío de Planificación horizontal asignado a EXT-C. Ver `docs/implementacion/REPORTE-EXT-A.md`.

Entrega original de I07 (histórica): cuatro ilustraciones oficiales WebP y variantes 480, `srcset`, carga diferida y SW v50; 51/51 pruebas en aquel checkpoint. I07 cerrada tras EXT-D y el eje Y; ver `docs/implementacion/REPORTE-I07.md`.

I06 en revisión: Aldo del kit montado en host dedicado; confirmación y privacidad explícitas, retorno, movimiento reducido y desmontaje. Ojo/crédito centrados y cifras Bodoni 700 en prueba. 50/50 pruebas, SW v49 offline. Ver `docs/implementacion/REPORTE-I06.md`.

I05 en revisión: 15 diseños × cuatro temas del kit corregido instalados; navegación, fondos, cuentas, movimientos, guía y respaldo mapeados. Filtros horizontales contenidos y crédito final. 50/50 pruebas; SW v48 offline. Dos diseños de categorías sin asignación automática; fallback `heart` existente. Ver `docs/implementacion/REPORTE-I05.md`.

I04B sigue en revisión tras cuarta corrección: lateral fijo durante scroll, privacidad visual con ojo accesible también en Más móvil y marca/eslogan alineados a la derecha; 49/49 pruebas y SW v47 sin conexión. Safari físico pendiente.

I04B sigue en revisión tras tercera corrección: anillo de gasto mensual frente a asignación en fondos de la misma moneda, desglose por categorías, botones horizontales contenidos y marca con eslogan en Más; 49/49 pruebas y SW v46 sin conexión. Safari físico pendiente.

I04B sigue en revisión tras segunda corrección: navegación lateral horizontal, Aldo estático oficial, privacidad lateral, CRC/USD/EUR en importes y gráfico mensual con total y «Sin categoría»; 49/49 pruebas y SW v45 sin conexión. Safari físico pendiente.

I04B continúa en revisión: gráfico mensual con desglose incluido «Sin categoría», privacidad en Más y selector Fecha contenido; 49/49 pruebas y SW v44 sin conexión. Safari físico pendiente. Ver `docs/implementacion/REPORTE-I04B.md`.

| Requisito | Fase | Estado | Prueba/evidencia |
|---|---:|---|---|
| Modelo, reglas monetarias y fixture aislado | 0 | Hecho | 7 subpruebas en `tests/domain.test.js` |
| Inicio y fondos, detalle, categorías simples | 1A | Hecho | Navegador integrado; `docs/TEST_REPORT.md` |
| Gasto, devolución, aporte, retiro, editar/eliminar | 1A | Hecho | Ejemplo exacto y edición/eliminación en navegador; dominio |
| Historial, búsqueda y filtros | 1A | Hecho | Búsqueda, tipo y fondo verificados en navegador |
| Guardado automático IndexedDB | 1A | Hecho | Recarga real tras creación de fondo |
| Guardado manual, borrador recuperable y conflictos | 1B | Hecho | Recuperación en nueva pestaña y aviso entre pestañas |
| Migración v1→v2, copia previa y deshacer | 1B | Hecho | Prueba de migración, importación y deshacer real |
| JSON validado y CSV seguro | 1B | Hecho | 4 pruebas y descarga/importación en navegador |
| Archivo local vinculado | 1B | Implementado; permiso limitado | Selector y handle; ruta final no verificada |
| PWA offline, temas y acento | 1B/4C | Hecho | Recarga/escritura sin servidor; shell v29 probado en localhost:4179 |
| Marca vertical, fuentes e instalación del kit corregido | I02 | Aprobada con ajuste pendiente | Contornos Bodoni 900, iconos 192/512 y maskable, WOFF2 locales y fallback `₡`; proporción/espaciado del logo pendientes de archivos corregidos por el usuario. El usuario autorizó seguir con I03; ver `docs/implementacion/REPORTE-I02.md` |
| Cuatro apariencias y tipografía del kit | I03 | Aprobada con ajuste pendiente | Ec/hc/ed/hd interactivos, logo por tema, preferencias anteriores conservadas, DM Sans y Bodoni 600, decimal subordinado; 49/49, shell v41 y Chromium offline. Usuario revisó apariencias; signo de colones y marca pendientes de recursos corregidos; ver `docs/implementacion/REPORTE-I03.md` |
| Navegación e Inicio modular | I04A | Aprobada con ajuste de fecha asignado a I04B | Escritorio superior; móvil con Registrar central y Planes desde Más; anillo y línea de gasto bruto etiquetados por moneda, ocultos en privacidad. 49/49; Chromium 320/390/768/1440, datos sintéticos y offline; revisión del usuario en teléfono; ver `docs/implementacion/REPORTE-I04A.md` |
| Fondos, movimientos, Más y formularios | I04B | En revisión | Tarjetas compactas/modulares, movimientos individuales, botones redondeados, indicaciones de formulario y fecha contenida; 49/49, cuatro anchos, alta/edición/cancelación sintética, privacidad y offline; ver `docs/implementacion/REPORTE-I04B.md` |
| Cuentas, ingresos reales y ajustes firmados | 2A | Hecho | Dominio y navegador aislado; `tests/phase2a.test.js` |
| Transferencias cuenta/fondo, misma moneda y operación atómica | 2A | Hecho | Dominio: conservación, edición, eliminación y límites de asignación |
| Compras divididas, cargo único y devolución por línea | 2A | Hecho | Ejemplo Walmart, CSV y navegador aislado |
| Migración v1/v2→v3 con copia previa | 2A | Hecho | Tests de migración y apertura de datos v2 en localhost |
| Límites semanales/mensuales/anuales, historial, rollover, archivo y corrección | 2B | Hecho | `tests/phase2b.test.js`; navegador aislado |
| Categorías anidadas y modo simple/avanzado | 2B | Hecho | Dominio y navegador aislado |
| Reportes: filtros, bruto/neto, distribución, tendencia y proyección condicionada | 2B | Hecho | Dominio y navegador aislado |
| Migración v3→v4 y copia recuperable | 2B | Hecho | Prueba de fixture; copia `before-v4` en IndexedDB |
| Drive OAuth opcional y configuración local | 3 | Implementado; conexión real sin verificar | `tests/phase3.test.js` con OAuth simulado; `docs/DRIVE_SETUP.md` |
| Copias versionadas, SHA-256 y restauración con vista previa | 3 | Implementado; Drive real sin verificar | Mock de lista/carga/descarga/corrupción; JSON validado |
| Cola offline, borrador excluido y persistencia tras recarga | 3 | Hecho localmente | Navegador aislado `127.0.0.1:4174`; 1→2 pendientes tras confirmar borrador |
| Divergencias y selección explícita entre historiales | 3 | Implementado; flujo real sin verificar | Clasificación unitaria y controles de interfaz; no hay merge |
| Metas vinculadas o independientes, aportes/retiros | 4A | Hecho | `tests/phase4a.test.js`; navegador aislado 4175, aporte y recarga |
| Deudas, pagos parciales y cuenta vinculada | 4A | Hecho | Dominio; navegador aislado 4175, pago sin cuenta |
| Recurrencias: plantilla, pendiente, editar/saltar/confirmar | 4A | Hecho; edición/salto UI sin verificar | Dominio idempotente; navegador aislado confirmó un vencimiento y verificó saldo tras recarga |
| Migración v4→v5 y copia recuperable | 4A | Hecho | Test de fixture; `before-v5` en IndexedDB |
| Distribución de ingresos exacta y reversión vinculada | 4B | Hecho | `tests/phase4b.test.js`; navegador aislado 4176, recarga y reversión |
| Borrado explícito de datos locales | 4B | Hecho | `tests/reset.test.js`; Firefox 161 en perfil aislado: BORRAR, estado vacío y recarga sin fondo sintético |
| Migración v5→v6 y copia recuperable | 4B | Hecho | Test de fixture; `before-v6` en IndexedDB |
| Importación CSV con mapeo, vista previa, duplicados y commit atómico | 4C | Hecho para ingresos/gastos simples | `tests/phase4c.test.js`; navegador aislado 4177 |
| Búsqueda universal de cuentas, fondos, planes y movimientos | 4C | Hecho | Test de dominio; navegador aislado 4177 y recarga |
| Lenguaje «Cantidad», explicación de cuentas/distribución y Planificación en navegación | 4C | Hecho | Inspección navegador 4177, escritorio y móvil 390 px |
| Tutorial en app y manual de texto para PDF editorial | 5A | Implementado como base revisable | Navegador aislado 4183, seis pasos y 390 px; `docs/MANUAL_SALDO.md` |
| Privacidad visual de cantidades | 4D | Hecho; solo pantalla y sesión actual | Navegador aislado 4180: ocultar, Más, recarga y móvil 390 px |
| Referencia diaria de límites con días restantes | 4D | Hecho | `tests/phase2b.test.js`; navegador aislado 4182, CRC 100 en 30 días → CRC 3,33/día |
| Sugerencia editable 55/5/10/15/15 para distribuir ingresos | 4D | Hecho para cinco destinos de la misma moneda | Navegador aislado 4182: reparto CRC 100, recarga y fondos 55/5/10/15/15 |
| Cifrado opcional de respaldos | 4D+ | Pendiente; no es requisito del uso local | — |
| Preparación de repositorio para Codex Cloud | Transición | Documentada; entorno remoto aún no verificado | `docs/CODEX_CLOUD.md`, plan maestro versionado, `npm test` local |
| Repositorio GitHub y sitio GitHub Pages | Publicación 0.9.0 | Hecho | `sfreminvillei/saldo`, `main`, Pages desde raíz; URL pública cargó SALDO |
| Pulido, accesibilidad, rendimiento y compatibilidad | 5 | Parcial | 10k movimientos sintéticos: 69 ms validación, 31 ms resúmenes; shell v37 medido en I02: 512 531 bytes, sin límite fijo; offline v37 en 4190 con fondo sintético; 320/390/768/1440 sin desbordamiento en versión histórica. Firefox 161: carga, fondo, borrado y apertura sin servidor en perfil aislado; otros flujos/móvil físico/WCAG pendientes |

## Capacidades ausentes o dependientes de plataforma

- No hay conexión bancaria, conversión automática de divisas, cálculo automático de intereses ni sincronización simultánea entre dispositivos. No se planifican como promesas de esta edición.
- Biometría, widgets del sistema, tareas garantizadas en segundo plano y acceso libre al sistema de archivos no son capacidades portables de esta app web estática.
- El cifrado de respaldos es opcional y no está implementado; privacidad visual no lo sustituye. La conexión Drive real requiere configuración y prueba con una cuenta autorizada.
- `netlify.toml` prepara el hosting estático, pero no existe un despliegue Netlify verificado. GitHub Pages sirve la versión preliminar 0.9.0; los cambios locales posteriores no se han publicado.
