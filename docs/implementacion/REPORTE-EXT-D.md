# EXT-D — Validación integral (02/12/2026, Costa Rica)

Estado: **APROBADA** por el usuario el 02/12/2026 tras revisar la corrección («Sí, quedó bien, quedó excelente. Entonces ya apruebo esta faceta»). EXT-C aprobada antes; base `9c2f53d`, corrección en `3822853`. Rama de prueba `saldo/ext-d-ajuste-preview` de `sfreminvillei/saldo-preview`. I07 del plan maestro permanece EN_REVISION.

## Resultados

- `npm test`: **52/52**. `git diff --check`: correcto. Shell v52 sin aumento: **128 recursos / 6 576 058 bytes** sin comprimir; no hay máximo fijo.
- Chromium aislado: cuatro apariencias × 320, 390, 768, 1024 y 1440 px × Más, Guía, Planificación y Movimientos. Sin desbordamiento, imágenes rotas ni errores JavaScript; todas las ilustraciones tienen atributo `alt`. Privacidad cambió a `aria-pressed=true` en los cuatro temas.
- SW controlando, DPR 2 y red desactivada: Más (12 imágenes), Guía (8) y Planificación (1) recargaron con todas las imágenes decodificadas.
- Medidas indicativas del navegador aislado: primera carga de Más **1062 ms** incluyendo imágenes e instalación, repetida **16 ms**; offline Más **16 ms**, Guía **124 ms**, Planificación **31 ms**. No representan rendimiento de Safari/Android físicos.
- Se inspeccionó la composición horizontal de Planificación en EXT-C. El usuario aprobó visualmente EXT-C y dejó imágenes adicionales para una etapa posterior. Logo oficial de Google Drive sigue pendiente por acceso al binario; no se inventó ni sustituyó.

## Corrección solicitada el 02/12/2026

- Guía: retirado el bloque final de la brújula; el paso 2 usa `primeros-pasos` del paquete editorial, sin repetir la cabecera. Modo de uso ahora usa la brújula aprobada. Las tres variantes oficiales de `primeros-pasos` se incorporaron al shell offline.
- Más: Drive queda al final de la misma tarjeta de Respaldo y recuperación, detrás de los controles locales, con una ilustración compartida. Se conservaron ID OAuth, controles, estado, lista y advertencias. Ningún dato existente se modifica.
- Inicio: Gasto diario tiene guías horizontales y verticales, fechas bajo cada punto y resumen del día con el pico. La lista de siete días conserva los importes exactos y la privacidad oculta el gráfico completo.
- `npm test` **52/52**; sintaxis y `git diff --check` correctos. Chromium a 320/390/844/1440 px en cuatro apariencias sin desbordamientos ni errores JS. Con SW v53 y red desactivada, Guía (7 imágenes) y Más (11) recargaron y decodificaron sus ilustraciones. Shell: **131 recursos / 7 111 130 bytes** sin comprimir, excluida la entrada raíz; no hay límite fijo. Capturas de gráfico y tarjeta de respaldo inspeccionadas.

## Revisión manual

1. Seleccionar `saldo/ext-d-ajuste-preview` en Pages del repositorio de prueba y revisar las cuatro apariencias en teléfono y escritorio.
2. En Empezar con SALDO, verificar la cabecera, el paso 2 y que ya no aparece la brújula al final; confirmar la brújula en Más → Modo de uso.
3. En Más, verificar que Respaldo y recuperación contiene al final el respaldo opcional de Drive, con una sola imagen y todos los controles.
4. Con gastos recientes, comprobar guías, fechas y pico en Inicio → Gasto diario. Activar el ojo de privacidad. Tras cargar en línea, abrir Más y Guía sin conexión.

La revisión física de EXT-D quedó aprobada por el usuario. Pidió añadir referencias monetarias al eje Y de Gasto diario durante la siguiente fase autorizada; ese ajuste no forma parte del checkpoint aprobado. Resolver el estado de I07 del plan maestro antes de I08A; no avanzar automáticamente. Modelo recomendado para I08A por `MODELOS.md`: **Sol Medio**.
