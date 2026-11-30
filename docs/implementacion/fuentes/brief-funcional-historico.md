# SALDO — Brief de diseño e integración (borrador 01)

Base: ZIP SALDO-proyecto-completo-2026-11-29, package 0.9.0, schemaVersion 6, shell v35; brujula-financiera(1).html. Este documento propone cambios, no autoriza modificar la aplicación original. Pruebas ejecutadas: 45/45. La apertura de localhost en el navegador de esta sesión quedó bloqueada por el entorno; la auditoría de la interfaz se basa en el código. La galería HTML es conceptual.

## 1. Dirección y entregables

Conservar «Tu dinero, con claridad» y el enfoque local-first. Aprobar primero una de las tres rutas en SALDO-taller-visual-01.html. La ruta 01 (Claridad orgánica) es recomendación, no decisión aprobada. Mantener los cuatro acentos ya soportados por preferencias; separar colores de marca, acento personalizable y semántica financiera. Tipografía del sistema en UI; logotipo vectorial independiente de las fuentes instaladas tras aprobación. SVG 24×24, trazo nominal 1.7–1.8, esquinas redondeadas, currentColor para iconos inline, contraste y etiquetas visibles. Ilustraciones originales simples, sin texto incrustado; SVG adaptable o variantes temáticas. No utilizar CDN, imágenes externas ni icon fonts. No introducir dependencias de ejecución.

### Inventario propuesto

- Marca: logotipo claro/oscuro, símbolo claro/oscuro, favicon, PNG 192 y 512, icono maskable específico (safe zone central de 80% del diámetro; si se exportan variantes extra, comprobar manifiesto).
- Navegación escritorio/móvil: inicio, fondos, planes, movimientos, mas. Reemplazar caracteres Unicode en index.html; conservar data-nav, aria-current, aria-label y rutas.
- Movimientos: expense, refund, topUp, withdrawal, income, adjustment, transfer, transferOut, transferIn, debtPayment. Distinguir entradas/salidas reales de asignaciones virtuales, signos y rótulos no dependen solo de color. Para debtPayment usar dirección; ajuste firmado requiere ambas orientaciones.
- Fondos: conservar wallet, home, travel, heart; ampliar con food, groceries, transport, fuel, utilities, rent, education, leisure, gifts, savings, emergency, technology, clothing, pet, family, work, business, investment, debt, subscriptions (24 total). IDs antiguos no cambian. Fallback wallet.
- Cuentas: cash, bank, savings, credit. Categorías actualmente tienen color y árbol, no icono persistido: primera fase puede usar un icono genérico y color; asignación individual requiere decisión de datos y migración/validación.
- Acciones (propuesta 24): add, edit, archive, restore, delete, search, filter, back, next, close, check, info, alert, eye, eye-off, download, upload, file, undo, settings, calendar, copy, chevron-down, refresh.
- Más (13 tarjetas actuales): primeros pasos, privacidad visual, modo de uso, cuentas reales, planificación, distribución, categorías, guardado, apariencia, respaldo y recuperación, Drive, borrar datos locales, tus datos. Rediseñar en grupos Aprender / Organizar / Preferencias / Datos y seguridad. Tratar borrar datos como acción peligrosa separada; no usar ilustración que minimice el riesgo.
- Primeros pasos (6): cuenta, fondo, gasto, distribución, metas/vencimientos, respaldo.
- Estados vacíos: fondos (inicio y presupuestos), metas, deudas, recurrencias, aportes, pagos, ingresos, límites, período futuro, cuentas, movimientos, reportes sin gastos. Error de arranque adicional requiere icono de alerta.
- Brújula: inicio, distribución, reserva, patrimonio, proyección, biblioteca. Reusar respaldo común cuando corresponda.

## 2. Implementación de marca/UI — PR independiente

Mapear index.html (.brand, .brand-mark, .side-nav, .bottom-nav, .privacy-toggle); src/app.js (iconPaths, fundIcon, entryRow, empty, renderMore, renderGuide); styles/app.css (temas, navegación, estados, tarjetas); manifest.webmanifest y icons/; sw.js y tests/sw-assets.test.js. Definir src/ui/icons.js con claves permitidas y función createIcon; si se usan símbolos SVG externos probar currentColor y política CSP. No interpolar SVG suministrado por el usuario. Mantener texto, foco, tamaños táctiles, y layout móvil. Imágenes decorativas aria-hidden o alt vacío. No cambiar lógica de commit ni importes. No sustituir el texto o signo por color.

Revisar pruebas existentes: shell <500000 bytes, importaciones/versiones exactas, navegación offline. Si ilustraciones adicionales exceden presupuesto, decidir caché opcional con fallback accesible y documentar comportamiento offline. Mantener rutas relativas para GitHub Pages, actualizar query versions y cache v35 al desplegar. Probar actualización desde v35 con datos existentes. Verificar 320/390/768/1440 px, teclado, contraste (WCAG AA 4.5:1 para texto normal y 3:1 en componentes relevantes), temas y acentos, Chromium/Firefox, PWA instalada. No publicar hasta revisión visual.

## 3. Brújula financiera — PR independiente

Original: cinco pestañas Inicio, Distribución, Autonomía, Aprender, Datos; siete modelos viola, warren, jars, ramit, zero, fire, autonomy; moneda CRC/USD/EUR sin conversión; proyecciones reales hipotéticas; persistencia localStorage brujula-financiera-v1 y exportación JSON/CSV propia. Mantener explicaciones, cautelas y referencias. No incrustar HTML entero como iframe: extraer cálculos puros y contenido, adaptar a componentes nativos. CSP de SALDO no permite script inline. Integrar ruta #aprendizaje y #brujula; Más agrupa Primeros pasos (existente), Brújula, Mi plan financiero. Datos de ejemplo no son datos reales; ofrecer llenar desde datos existentes solo con confirmación y origen explícito.

Flujo propuesto: elegir método -> ingreso hipotético -> editar porcentajes -> validar exactamente 100% en puntos básicos -> simular -> guardar borrador de plan -> mapear cada asignación a fondo/meta independiente existente de misma moneda o proponer creación sin saldo inicial -> vista previa -> confirmar. No crear ingreso ficticio ni aportar dinero por simular. Plan persistente es una nueva entidad o preferencia versionada (decidir con Codex, incluir backup/migración si procede). Para aplicar a ingreso real, reutilizar src/domain/distribution.js: distribution.apply, splitDistribution y reglas existentes. Filtrar filas 0%, rechazar suma distinta de 10000, destinos repetidos o incompatibles. No distribuir ingreso ya distribuido, no sumar dos veces fondos ni límites. Meta vinculada se trata mediante su fondo. Si hay que crear varios destinos y guardar el plan en bloque, implementar comando/lote atómico con pruebas, no llamadas separadas sin rollback. Categorías mixtas necesitan elección del usuario. Los pagos de deuda son eventos reales separados: reservar para deuda no paga automáticamente la deuda. Los límites son observadores, no destino de distribution.apply. No interpretar inversión simulada como inversión ejecutada. No sumar monedas, ni redondear con floats importes reales.

Pruebas: siete modelos, personalización, 0%, suma 100%, redondeo exacto, importes pequeños, divisas, destinos archivados, cuenta de ingreso, reversión, duplicados, cancelación sin cambio, rollback, restauración de plan si persistente, funcionamiento offline, ocultación de cantidades conforme a política de SALDO. Proyección: tasa real, aporte al fin de mes, hipótesis no garantías, validación de rango y ausencia de gasto definido. Mantener los datos de la Brújula original separados o importar explícitamente con validación; no confundir formatos JSON.

## 4. Respaldo — PR independiente

Estado real: src/data/drive.js y drive-auth.js, cola persistente y versiones inmutables ya existen. docs/DRIVE_SETUP.md es referencia interna. No rehacer OAuth. UI en Más: una entrada Respaldo y recuperación con tres secciones (copia local, Drive opcional, restauración). Separar JSON completo de CSV de consulta/importación; estado local/borrador/pendiente/remoto confirmado; fechas y errores; restaurar con vista previa y confirmación, preservar copia anterior. No ocultar que JSON no está cifrado. No llamar sincronización multidispositivo a la copia versionada. Conservar conflicto, subida independiente y pausa. Mantener borrado local separado.

Configuración técnica: OAuth client ID web público, sin client secret; habilitar Drive API, consentimiento, cuenta de prueba; orígenes autorizados exactos (localhost:4173 y producción HTTPS; para GitHub Pages origen sin /saldo/). Scope drive.file. Token únicamente en memoria. La sesión requiere autorización, app abierta y conexión; reconectar cuando expire. Para uso personal, comprobar carga, restauración y conflictos con datos sintéticos antes de usar finanzas reales. Para publicación, evaluar configuración/consentimiento y políticas de Google. Cifrado opcional cliente es fase separada; diseñar recuperación de clave y formato versionado antes de recomendarlo. Nunca almacenar secreto en repositorio ni registrar tokens/datos financieros. No cambiar el scope a acceso completo. Cerrar conexión local y revocar autorización son acciones distintas; aclararlas.

Referencias oficiales:
- https://developers.google.com/identity/oauth2/web/guides/use-token-model
- https://developers.google.com/workspace/drive/api/guides/api-specific-auth
- https://developers.google.com/identity/oauth2/web/guides/get-google-api-clientid

## 5. Orden recomendado

A. Aprobar marca y sistema visual; B. producir paquete vectorial final + catálogo + mapeo; C. implementar UI en rama separada y revisar pruebas; D. integrar Brújula y plan en PR funcional separado; E. pulir respaldo y validar OAuth real con cuenta de prueba; F. revisar actualización, accesibilidad y offline antes de publicar. No asumir aprobación de logotipo, cambio de schema ni acceso real a Drive. Mantener ZIP original intacto.
