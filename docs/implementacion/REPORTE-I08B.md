# I08B — Convertir Brújula en destinos (03/12/2026)

Estado: **EN_REVISION**. I08A aprobada por el usuario el 03/12/2026 («ya está aprobada, pues esta faceta»). Rama local `implementacion/i08b-convertir-plan`; vista previa `saldo/i08b-preview` en `sfreminvillei/saldo-preview`. Sin cambios en `origin/main`.

## Entrega

- Distribución ofrece vista previa y confirmación para crear un fondo por asignación positiva. Exige 10000 puntos básicos; todos los fondos nuevos tienen saldo inicial cero. Los montos de ejemplo no se registran. Una plantilla local permite rellenar «Distribuir ingreso» cuando haya un ingreso real confirmado de la misma moneda.
- Autonomía ofrece vista previa y confirmación para crear metas independientes con los objetivos calculados de reserva y patrimonio. No crea aportes ni movimientos.
- La creación de varios destinos usa una única operación guardada (o un único borrador en modo manual). Rechaza nombres activos repetidos en la misma moneda. El formulario de ingreso vuelve a validar destinos activos y moneda; `distribution.apply` conserva redondeo determinista, rechazo de repetición y reversión.
- Sin entidad ni migración nueva. El vínculo de plantilla es local a este navegador; si falta o un fondo se archiva, la distribución manual existente sigue disponible. No se crean límites presupuestarios ni se pagan deudas automáticamente.

## Pruebas

- `npm test`: **59/59**. Nueva prueba: creación de cinco fondos vacíos, fallo sin mutar el original, respaldo/restauración, aplicación única de ingreso sintético de 101 unidades menores, rechazo de duplicados y reversión sin borrar el ingreso.
- Chromium aislado: cinco fondos creados en una revisión con saldo cero; dos metas independientes creadas en otra; ningún movimiento al crear destinos. Ingreso sintético de 10001 unidades menores: plantilla 55/5/10/15/15, cinco aportes que suman exactamente 10001 y un único ingreso. Cancelación sin cambios; modo manual muestra borrador pendiente. Vistas previas sin desbordamiento a 320/390/844/1440 px; recarga offline con SW, sin errores de página.
- Shell v57: **132 recursos / 7 158 284 bytes** excluida la raíz; +6100 bytes respecto a v56. Navegación indicativa aislada: primera **259 ms**, repetida **110 ms**, offline **137 ms**; sin comparación controlada con v56. Android/Safari físicos pendientes.

## Revisión manual

1. En Brújula → Distribución, elegir y editar un método; verificar que la vista previa exija 100 % y que sus importes sean solo referencia.
2. Confirmar fondos y comprobar en Fondos que comienzan en cero; repetir la acción y revisar el aviso de nombre duplicado.
3. En Autonomía, revisar objetivos y crear metas; comprobar en Planificación que sean independientes y sin aportes.
4. Registrar un ingreso de prueba en una cuenta, abrir Más → Distribución, usar la plantilla de Brújula y confirmar; verificar importes y reversión. En modo manual, usar «Guardar ahora».

Siguiente fase **I09A** solo tras aprobación. `MODELOS.md`: **Sol Alto**.
