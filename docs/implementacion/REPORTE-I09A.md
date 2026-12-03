# I09A — Respaldo local, recuperación y eliminación segura (03/12/2026)

Estado: **EN_REVISION**. I08B aprobada por el usuario el 03/12/2026. Rama local `implementacion/i09a-recuperacion-eliminacion`; vista previa corregida `saldo/i09a-ajuste-preview` en `sfreminvillei/saldo-preview`. `origin/main` intacto.

## Cambios

- Más muestra en un solo resumen el estado de la copia local confirmada, borrador, archivo vinculado y copias pendientes/confirmadas de Drive. JSON sigue siendo respaldo completo; CSV, consulta/importación parcial. La vista previa de JSON ahora muestra cuentas, fondos, metas, límites, movimientos y asignaciones, validación de esquema/relaciones, y si el conjunto difiere. Los JSON no están cifrados.
- «Restaurar copia previa» aparece solo cuando existe una copia anterior a una importación. `replaceWithImport` conserva esa copia y la opción existente de deshacer. No se cambió el esquema ni la lógica de Drive.
- Se añadieron controles «Eliminar» para fondos, metas, cuentas, categorías, límites, deudas y recurrencias. Piden confirmación. La corrección solicitada permite eliminar también elementos con saldo e historial: un diálogo nombra el elemento, enumera todos los registros relacionados y exige escribir `BORRAR` exactamente. La operación en cascada es atómica y reversible con «Deshacer último cambio»; archivar sigue disponible para conservar el historial. No se borró ningún dato real ni remoto. El último cambio confirmado sigue siendo reversible desde Más.

## Pruebas

- `npm test` **64/64**. Casos de eliminación simple y en cascada: fondo con saldo, gasto, devolución, meta vinculada y distribución; ingreso distribuido; presupuesto con períodos; cuenta y categoría con operaciones. Respaldo válido antes/después y rechazo de JSON con relación rota.
- Chromium aislado: eliminación de un fondo sintético, JSON inválido rechazado sin cambiar datos, importación válida de cinco fondos y restauración desde la copia anterior de cuatro fondos. Más sin desbordamiento a 320/390/844/1440 px; estado de copias visible, recarga offline controlada por SW. La restauración se verificó con navegación explícita a Más tras importar. En otra prueba, `borrar` en minúsculas fue rechazado; `BORRAR` eliminó un fondo distribuido, conservó el ingreso y «Deshacer» restauró fondo y distribución.
- Shell v59: **132 recursos / 7 169 295 bytes** excluida la raíz; +6702 bytes frente a v58. Navegación indicativa aislada: 289 ms primera, 118 ms repetida, 151 ms offline. Android/Safari físicos pendientes.

## Revisión manual

1. En Más, revisar el estado de copias y descargar un JSON de datos de prueba; confirmar que CSV se presenta aparte y que el JSON no está cifrado.
2. Importar ese JSON: revisar la vista previa, confirmar y usar «Restaurar copia previa» para recuperar el conjunto anterior.
3. Crear un fondo y una meta de prueba; revisar la lista de registros afectados, escribir `BORRAR`, eliminarlos y probar «Deshacer último cambio». Cancelar y escribir `borrar` en minúsculas no deben eliminar.
4. Con datos de prueba, eliminar un fondo con aportes o distribución y un presupuesto con períodos; comprobar que la vista previa indica las dependencias y que los saldos restantes son coherentes.

Siguiente fase **I09B** solo tras aprobación. `MODELOS.md`: **Sol Alto**.
