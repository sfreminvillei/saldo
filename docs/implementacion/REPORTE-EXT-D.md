# EXT-D — Validación integral (01/12/2026, Costa Rica)

Estado: **EN_REVISION**. EXT-C aprobada por el usuario; base `9c2f53d`. Rama local `implementacion/ext-d-validacion`, destino de revisión `saldo/ext-d-preview` en `sfreminvillei/saldo-preview`. I07 del plan maestro permanece EN_REVISION. Esta subfase no cambia código ni imágenes.

## Resultados

- `npm test`: **52/52**. `git diff --check`: correcto. Shell v52 sin aumento: **128 recursos / 6 576 058 bytes** sin comprimir; no hay máximo fijo.
- Chromium aislado: cuatro apariencias × 320, 390, 768, 1024 y 1440 px × Más, Guía, Planificación y Movimientos. Sin desbordamiento, imágenes rotas ni errores JavaScript; todas las ilustraciones tienen atributo `alt`. Privacidad cambió a `aria-pressed=true` en los cuatro temas.
- SW controlando, DPR 2 y red desactivada: Más (12 imágenes), Guía (8) y Planificación (1) recargaron con todas las imágenes decodificadas.
- Medidas indicativas del navegador aislado: primera carga de Más **1062 ms** incluyendo imágenes e instalación, repetida **16 ms**; offline Más **16 ms**, Guía **124 ms**, Planificación **31 ms**. No representan rendimiento de Safari/Android físicos.
- Se inspeccionó la composición horizontal de Planificación en EXT-C. El usuario aprobó visualmente EXT-C y dejó imágenes adicionales para una etapa posterior. Logo oficial de Google Drive sigue pendiente por acceso al binario; no se inventó ni sustituyó.

## Revisión manual

1. Seleccionar `saldo/ext-d-preview` en Pages del repositorio de prueba y probar las cuatro apariencias en teléfono y escritorio.
2. Verificar Más, los seis pasos de Guía y Planificación horizontal/vertical; confirmar que no hay cortes y que los botones responden.
3. Ocultar y mostrar importes desde el ojo; comprobar que las imágenes no exponen cantidades reales.
4. Tras cargar en línea, abrir Más, Guía y Planificación sin conexión.

Pendiente: validación física del usuario y aprobación de EXT-D. Después, resolver el estado de I07 del plan maestro antes de I08A; no avanzar automáticamente. Modelo recomendado para I08A por `MODELOS.md`: **Sol Medio**.
