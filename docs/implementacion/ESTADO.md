# Estado de implementación — fuente persistente
- Iniciativa: SALDO Essential Design Kit v1.0 corregido + Brújula + respaldo.
- Fase actual: I06
- Estado: EN_REVISION (implementación y pruebas completadas; pendiente revisión manual del usuario)
- Última fase aprobada: I05 (02/12/2026: usuario indicó «me gusta mucho… los iconos se quedan bien» y pidió los retoques con la siguiente faceta). La proporción/espaciado del logotipo sigue pendiente de recursos corregidos por el usuario.
- Siguiente fase después de aprobar: I07
- Rama / base / checkpoint: `implementacion/i06-aldo` / I05 `7024cb3`; I06 en la rama actual. `origin/main` permanece en `2a16a11`. Destino de prueba autorizado: `sfreminvillei/saldo-preview`, nueva rama `saldo/i06-preview`; `saldo-preview/main` conserva Sanident `9a171fd`.
- Evidencias / tests / bloqueos: `REPORTE-I06.md` y `docs/TEST_REPORT.md` (02/12/2026); `npm test` 50/50, sintaxis/diff, Aldo en eventos explícitos, movimiento reducido, 320–1440 px y SW v49 offline; 96 recursos/575 529 bytes. Pendiente: revisión física Android/iPhone, cuatro temas, teclado, zoom 200 % y flujos completos. No avanzar a I07 antes de aprobación.
- Autorización de publicación: repositorio original main/Pages NO; repositorio público separado de previsualización SÍ. Publicar solo checkpoints de fase en ramas nuevas de `saldo-preview`; el usuario selecciona la rama de Pages.

## Historial (añadir una entrada por revisión/aprobación, sin inventar)
| Fase | Estado | Evidencia y checkpoint | Aprobación explícita |
|---|---|---|---|
| I01 | APROBADA | Auditoría, rama y diff local; 45/45; kit 161 archivos y hash verificado; shell 292 768 bytes | 30/11/2026, «Continua» |
| I02 | APROBADA CON AJUSTE PENDIENTE | Fuentes OFL, marca e iconos; `75025c5`, shell v39, 46/46. Proporción/espaciado del logo quedan para archivos corregidos por el usuario. | 30/11/2026, «Continuemos con lo demás… sigamos con la siguiente faceta» |
| I03 | APROBADA CON AJUSTES PENDIENTES | Cuatro paletas y logos, shell v41, 49/49, Chromium offline con tema y CRC 125,50 persistentes; rama pública `saldo/i03-preview` en `saldo-preview`. Usuario configuró Pages y revisó apariencias; verificación remota de este entorno bloqueada por red. | 01/12/2026, «Ya lo logré… podemos seguir con el siguiente paso… todo se ve muy bien. Además de la aplicación de los aspectos» |
| I04A | APROBADA CON CORRECCIÓN ASIGNADA A I04B | Navegación superior, Registrar central móvil, Planes desde Más, gráficos de Inicio; shell v42, 49/49, navegador 320/390/768/1440, datos y offline. | 01/12/2026, «Ya lo revisé en el Teléfono y se ve bien… el selector de la fecha es más largo… podemos seguir» |
| I04B | APROBADA CON AJUSTES ASIGNADOS A I05 | Fondos compactos, movimientos individuales, Más modular; Fecha, anillo frente a fondos, lateral fijo con ojo, marca/eslogan a la derecha; shell v47, 49/49, navegador y offline. | 01/12/2026, «excelente, mucho mejor… puedes adaptar con la siguiente faceta» |
| I05 | APROBADA CON RETOQUES ASIGNADOS A I06 | Iconos oficiales 15×4, filtros/botones horizontales, crédito; shell v48, 50/50, navegador y offline. | 02/12/2026, «me gusta mucho… los iconos se quedan bien… como falta la siguiente faceta» |
| I06 | EN_REVISION | Aldo oficial, ojo/crédito centrados, cifras Bodoni 700; shell v49, 50/50, navegador y offline. | Pendiente |

Mantener estado real, fecha, archivos relevantes, resumen de pruebas y pendientes. Si se reinicia el contexto, este archivo más PLAN.md y AGENTS.md permiten reanudar sin depender del chat.
