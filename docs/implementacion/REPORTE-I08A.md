# I08A — Brújula educativa (02/12/2026)

Estado: **EN_REVISION**. Base aprobada I07 `2f8b1af`; rama local `implementacion/i08a-brujula`, rama de prueba `saldo/i08a-preview` en `sfreminvillei/saldo-preview`. `origin/main` no se modificó. I08B no se inició.

## Entrega

- El HTML original `docs/implementacion/fuentes/brujula-financiera.html` se inspeccionó antes de portar. Sus siete métodos y proporciones, comparación, distribución editable, redirección de pagos extra, cálculos de reserva/patrimonio/proyección y cautelas educativas se trasladaron a `src/domain/compass.js` y `src/ui/compass.js`. Sin iframe, scripts inline ni dependencias de ejecución.
- Acceso desde Más → Primeros pasos y el final de la Guía. Cinco secciones: Inicio, Distribución, Autonomía, Aprender y Datos. Usa tipografía, colores, tarjetas, icono de privacidad e ilustración aprobada de SALDO; en móvil el ojo también está en la Brújula.
- Los porcentajes se validan en puntos básicos y el presupuesto solo se marca equilibrado al sumar exactamente 10000. El escenario es hipotético, sin conversión de divisas ni comandos sobre fondos, cuentas o transacciones. La simulación usa el almacenamiento separado `saldo-brujula-v1`; importar JSON requiere elección explícita y nunca importa el respaldo de SALDO como tal. JSON/CSV exportables, restablecimiento con confirmación y copia local inválida conservada.
- CSS y módulos versionados junto al shell v55. Los enlaces de referencia educativos son optativos y requieren Internet; las calculadoras y el contenido funcionan offline. El APK se pospuso por decisión del usuario hasta la versión final.

## Pruebas

- `npm test`: **57/57**; cinco pruebas nuevas comprueban los siete modelos y porcentajes originales, 10000 puntos básicos, redirección de deuda, fórmulas de autonomía y validación de respaldo. Sintaxis de app, dominio, UI y SW; `git diff --check`: correctos.
- Chromium aislado: las cinco secciones a 320/390/844/1440 px sin desbordamiento; cuatro apariencias aplicadas desde Más con la Brújula legible y sin desbordamiento móvil. Edición de porcentaje y cambio de modelo, siete tarjetas educativas, JSON exportado e importado, privacidad, copia local inválida y recarga offline comprobados. El snapshot de IndexedDB de SALDO coincidió antes y después de simular. La ilustración de Brújula decodificó offline.
- Shell v55: **133 recursos / 7 150 795 bytes** sin comprimir, excluida la entrada raíz; +38 678 bytes respecto a v54, sin límite fijo. Navegación indicativa en Chromium aislado: primera **421 ms**, repetida **133 ms**, offline **123 ms**. No son mediciones de Android/Safari físicos.

## Revisión manual

1. En Más → Primeros pasos, abrir Brújula y probar los siete modelos; editar un porcentaje hasta que deje de sumar 100% y restaurar el método.
2. Probar reserva, patrimonio y proyección con cifras de ejemplo en CRC y USD; confirmar que ninguna simulación altera fondos ni movimientos reales.
3. En teléfono, activar el ojo dentro de Brújula y comprobar la ocultación de importes; volver a mostrar, exportar e importar un JSON de Brújula.
4. Abrir la Brújula sin conexión después de haberla cargado en línea y revisar Inicio, Aprender y las calculadoras.

Pendiente: revisión física y aprobación del usuario. La próxima fase es I08B, solo tras aprobación; `MODELOS.md` recomienda **Sol Alto**.
