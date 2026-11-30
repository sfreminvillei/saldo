# Matriz de funcionalidades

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
| Borrado explícito de datos locales | 4B | Implementado; borrado final UI sin verificar | Diálogo y frase incorrecta en navegador; `tests/reset.test.js` con base simulada |
| Migración v5→v6 y copia recuperable | 4B | Hecho | Test de fixture; `before-v6` en IndexedDB |
| Importación CSV con mapeo, vista previa, duplicados y commit atómico | 4C | Hecho para ingresos/gastos simples | `tests/phase4c.test.js`; navegador aislado 4177 |
| Búsqueda universal de cuentas, fondos, planes y movimientos | 4C | Hecho | Test de dominio; navegador aislado 4177 y recarga |
| Lenguaje «Cantidad», explicación de cuentas/distribución y Planificación en navegación | 4C | Hecho | Inspección navegador 4177, escritorio y móvil 390 px |
| Tutorial en app y manual de texto para PDF editorial | 5A | Planificado | Añadido al documento maestro; redactar al finalizar módulos |
| Privacidad visual de cantidades | 4D | Hecho; solo pantalla y sesión actual | Navegador aislado 4180: ocultar, Más, recarga y móvil 390 px |
| Plantillas, disponible diario, cifrado opcional | 4D+ | Pendiente | — |
| Repositorio GitHub y sitio GitHub Pages | Publicación 0.9.0 | Preparado localmente; publicación pendiente | Conector sin creación de repositorios y navegador sin sesión GitHub |
| Pulido, accesibilidad, rendimiento y compatibilidad | 5 | Pendiente | — |
