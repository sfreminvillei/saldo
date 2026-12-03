# I09A — Respaldo local, recuperación y eliminación segura (03/12/2026)

Estado: **EN_REVISION**. I08B aprobada por el usuario el 03/12/2026. Rama local `implementacion/i09a-recuperacion-eliminacion`; vista previa `saldo/i09a-preview` en `sfreminvillei/saldo-preview`. `origin/main` intacto.

## Cambios

- Más muestra en un solo resumen el estado de la copia local confirmada, borrador, archivo vinculado y copias pendientes/confirmadas de Drive. JSON sigue siendo respaldo completo; CSV, consulta/importación parcial. La vista previa de JSON ahora muestra cuentas, fondos, metas, límites, movimientos y asignaciones, validación de esquema/relaciones, y si el conjunto difiere. Los JSON no están cifrados.
- «Restaurar copia previa» aparece solo cuando existe una copia anterior a una importación. `replaceWithImport` conserva esa copia y la opción existente de deshacer. No se cambió el esquema ni la lógica de Drive.
- Se añadieron controles «Eliminar» para fondos, metas, cuentas, categorías, límites, deudas y recurrencias. Piden confirmación. Solo se eliminan elementos sin saldo inicial ni referencias históricas; la validación del conjunto rechaza vínculos restantes. Los elementos con historial se pueden archivar (fondo incluido). No se borró ningún dato real ni remoto. El último cambio confirmado sigue siendo reversible desde Más.

## Pruebas

- `npm test` **61/61**. Nuevos casos: eliminación de fondo/meta sin uso, rechazo de fondo vinculado y cuenta con saldo, respaldo válido después del cambio y rechazo de JSON con relación rota.
- Chromium aislado: eliminación de un fondo sintético, JSON inválido rechazado sin cambiar datos, importación válida de cinco fondos y restauración desde la copia anterior de cuatro fondos. Más sin desbordamiento a 320/390/844/1440 px; estado de copias visible, recarga offline controlada por SW. La restauración se verificó con navegación explícita a Más tras importar.
- Shell v58: **132 recursos / 7 162 593 bytes** excluida la raíz; +4309 bytes frente a v57. Navegación indicativa aislada: 284 ms primera, 115 ms repetida, 131 ms offline. Android/Safari físicos pendientes.

## Revisión manual

1. En Más, revisar el estado de copias y descargar un JSON de datos de prueba; confirmar que CSV se presenta aparte y que el JSON no está cifrado.
2. Importar ese JSON: revisar la vista previa, confirmar y usar «Restaurar copia previa» para recuperar el conjunto anterior.
3. Crear un fondo y una meta de prueba sin movimientos, eliminarlos y comprobar que desaparecen; probar «Deshacer último cambio».
4. Intentar eliminar un fondo con aportes o una cuenta con saldo: debe rechazarse y ofrecer archivar sin perder historial.

Siguiente fase **I09B** solo tras aprobación. `MODELOS.md`: **Sol Alto**.
