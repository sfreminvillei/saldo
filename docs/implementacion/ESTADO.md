# Estado de implementación — fuente persistente
- Iniciativa: SALDO Essential Design Kit v1.0 corregido + Brújula + respaldo.
- Fase actual: I04B
- Estado: EN_REVISION (correcciones solicitadas implementadas y probadas; pendiente revisión manual del usuario)
- Última fase aprobada: I04A (01/12/2026: usuario la revisó en teléfono, indicó que se ve bien y pidió seguir). La longitud del selector Fecha fue asignada a I04B y corregida para revisión. Por instrucción posterior, los importes muestran CRC en vez del signo de colones. La proporción/espaciado del logotipo sigue pendiente de recursos corregidos por el usuario.
- Siguiente fase después de aprobar: I05
- Rama / base / checkpoint: `implementacion/i04b-formularios` / I04A `6c332b5` / I04B previo `54d2186`; segunda corrección actual en la misma rama. `origin/main` permanece en `2a16a11`. Destino de prueba: `sfreminvillei/saldo-preview`, misma rama `saldo/i04b-preview` para actualizar la revisión en Pages; `saldo-preview/main` conserva Sanident `9a171fd`.
- Evidencias / tests / bloqueos: `REPORTE-I04B.md` y `docs/TEST_REPORT.md` (01/12/2026); `npm test` 49/49, sintaxis/diff, Fecha alineada previamente; barra lateral y Aldo estático oficial a 701–1440 px, navegación inferior a 390 px, gasto sin categoría visible en anillo, privacidad lateral, SW v45 offline. Shell 39 recursos/540 081 bytes. Pendiente: Safari físico, teclado, zoom 200 %, flujos completos y cuatro apariencias. El usuario revisará Pages desde la rama de prueba. No avanzar a I05 antes de aprobación.
- Autorización de publicación: repositorio original main/Pages NO; repositorio público separado de previsualización SÍ. Publicar solo checkpoints de fase en ramas nuevas de `saldo-preview`; el usuario selecciona la rama de Pages.

## Historial (añadir una entrada por revisión/aprobación, sin inventar)
| Fase | Estado | Evidencia y checkpoint | Aprobación explícita |
|---|---|---|---|
| I01 | APROBADA | Auditoría, rama y diff local; 45/45; kit 161 archivos y hash verificado; shell 292 768 bytes | 30/11/2026, «Continua» |
| I02 | APROBADA CON AJUSTE PENDIENTE | Fuentes OFL, marca e iconos; `75025c5`, shell v39, 46/46. Proporción/espaciado del logo quedan para archivos corregidos por el usuario. | 30/11/2026, «Continuemos con lo demás… sigamos con la siguiente faceta» |
| I03 | APROBADA CON AJUSTES PENDIENTES | Cuatro paletas y logos, shell v41, 49/49, Chromium offline con tema y CRC 125,50 persistentes; rama pública `saldo/i03-preview` en `saldo-preview`. Usuario configuró Pages y revisó apariencias; verificación remota de este entorno bloqueada por red. | 01/12/2026, «Ya lo logré… podemos seguir con el siguiente paso… todo se ve muy bien. Además de la aplicación de los aspectos» |
| I04A | APROBADA CON CORRECCIÓN ASIGNADA A I04B | Navegación superior, Registrar central móvil, Planes desde Más, gráficos de Inicio; shell v42, 49/49, navegador 320/390/768/1440, datos y offline. | 01/12/2026, «Ya lo revisé en el Teléfono y se ve bien… el selector de la fecha es más largo… podemos seguir» |
| I04B | EN_REVISION | Fondos compactos, movimientos individuales, Más modular; Fecha, gráfico sin categoría con total, barra lateral/Aldo, código CRC; shell v45, 49/49, navegador y offline. | Pendiente |

Mantener estado real, fecha, archivos relevantes, resumen de pruebas y pendientes. Si se reinicia el contexto, este archivo más PLAN.md y AGENTS.md permiten reanudar sin depender del chat.
