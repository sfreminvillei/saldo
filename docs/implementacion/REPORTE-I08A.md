# I08A — Brújula educativa (02/12/2026)

Estado: **EN_REVISION**. Base aprobada I07 `2f8b1af`; rama local `implementacion/i08a-brujula`, rama de prueba actual `saldo/i08a-ajuste-preview` en `sfreminvillei/saldo-preview`. `origin/main` no se modificó. I08B no se inició.

## Entrega

- El HTML original `docs/implementacion/fuentes/brujula-financiera.html` se inspeccionó antes de portar. Sus siete métodos y proporciones, comparación, distribución editable, redirección de pagos extra, cálculos de reserva/patrimonio/proyección y cautelas educativas se trasladaron a `src/domain/compass.js` y `src/ui/compass.js`. Sin iframe, scripts inline ni dependencias de ejecución.
- Acceso desde Más → Primeros pasos y el final de la Guía. Cuatro secciones: Inicio y aprender, Distribución, Autonomía y Datos. La portada presenta la herramienta con la ilustración aprobada, los conceptos y los siete métodos; no muestra cifras simuladas. Dos botones horizontales conducen a Distribución y Autonomía. Una copia local que estaba en Aprender abre el nuevo Inicio sin perder valores.
- Distribución contiene el ingreso de ejemplo y muestra cada asignación con su color en el anillo y una leyenda concordante; Autonomía conserva las métricas de reserva, patrimonio y proyección. Datos y el aviso educativo siguen separados. No se añadieron imágenes ni se modificó el libro financiero.
- Los porcentajes se validan en puntos básicos y el presupuesto solo se marca equilibrado al sumar exactamente 10000. El escenario es hipotético, sin conversión de divisas ni comandos sobre fondos, cuentas o transacciones. La simulación usa el almacenamiento separado `saldo-brujula-v1`; importar JSON requiere elección explícita y nunca importa el respaldo de SALDO como tal. JSON/CSV exportables, restablecimiento con confirmación y copia local inválida conservada.
- CSS y módulos versionados junto al shell v56. Los enlaces de referencia educativos son optativos y requieren Internet; las calculadoras y el contenido funcionan offline. El APK se pospuso por decisión del usuario hasta la versión final.

## Pruebas

- `npm test`: **58/58**; la prueba adicional verifica la migración de la pestaña Aprender. Sintaxis de app, dominio, UI y SW; `git diff --check`: correctos.
- Chromium aislado: las cinco secciones a 320/390/844/1440 px sin desbordamiento; cuatro apariencias aplicadas desde Más con la Brújula legible y sin desbordamiento móvil. Edición de porcentaje y cambio de modelo, siete tarjetas educativas, JSON exportado e importado, privacidad, copia local inválida y recarga offline comprobados. El snapshot de IndexedDB de SALDO coincidió antes y después de simular. La ilustración de Brújula decodificó offline.
- Corrección visual en Chromium aislado: cuatro secciones a 320/390/844/1440 px sin desbordamiento; imagen a la derecha del texto en escritorio, dos botones en paralelo, siete metodologías con segmentos diferenciados, anillo y leyenda en las cuatro apariencias, recarga offline bajo service worker, sin errores JS. No se probó en Android/Safari físicos.
- Shell v56: **132 recursos / 7 152 184 bytes** sin comprimir, excluida la entrada raíz; +1 389 bytes respecto a v55, sin límite fijo. Navegación indicativa aislada: primera **466 ms**, repetida **143 ms**, offline **153 ms**; v55 midió 421/133/123 ms en otra ejecución. No son mediciones físicas ni una comparación controlada.

## Revisión manual

1. Abrir Brújula: confirmar que Inicio y aprender explica la herramienta sin mostrar montos de ejemplo y que la ilustración queda junto al texto en escritorio.
2. Usar los dos botones finales: Distribución a la izquierda y Autonomía a la derecha, también en móvil.
3. En Distribución, cambiar entre metodologías y comprobar que el anillo y la leyenda muestran colores por categoría, incluso cuando la suma no es 100%.
4. Revisar que las cifras simuladas estén dentro de Distribución y Autonomía; que Datos y el aviso educativo sigan presentes y funcionen sin conexión.

Pendiente: revisión física y aprobación del usuario. La próxima fase es I08B, solo tras aprobación; `MODELOS.md` recomienda **Sol Alto**.
