# Estado de implementación — fuente persistente
- Iniciativa: SALDO Essential Design Kit v1.0 corregido + Brújula + respaldo.
- Fase actual: I04A
- Estado: EN_REVISION (implementación y pruebas completadas; pendiente revisión manual del usuario)
- Última fase aprobada: I03 (01/12/2026: el usuario confirmó publicación por ramas, valoró positivamente las cuatro apariencias y pidió seguir). El símbolo de colones y la proporción/espaciado del logotipo quedan pendientes de recursos corregidos por el usuario; no se sustituyó la fuente oficial.
- Siguiente fase después de aprobar: I04B
- Rama / base / checkpoint: `implementacion/i04a-navegacion` / I03 `7109a13` / I04A `be121ff` (implementación y reporte). `origin/main` permanece en `2a16a11`. Destino de prueba renombrado por el usuario: `sfreminvillei/saldo-preview`, rama de Pages `saldo/i03-preview` y checkpoint separado `saldo/i04a-preview`; `saldo-preview/main` conserva Sanident `9a171fd`.
- Evidencias / tests / bloqueos: `REPORTE-I04A.md` y `docs/TEST_REPORT.md` (01/12/2026); `npm test` 49/49, sintaxis, diff, cuatro anchos 320/390/768/1440 sin desbordamiento, rutas/diálogo, datos sintéticos antes y después de recarga, privacidad de gráficos y ruta Registrar offline. GitHub Pages no se pudo abrir desde este entorno por `ERR_TUNNEL_CONNECTION_FAILED`; el usuario informó que configuró la publicación y revisó I03. Pendientes de revisión manual: demo I04A en teléfono y escritorio, zoom 200 %, teclado, instalación y símbolo de colones. No avanzar a I04B antes de aprobación.
- Autorización de publicación: repositorio original main/Pages NO; repositorio público separado de previsualización SÍ. Publicar solo checkpoints de fase en `saldo-preview`.

## Historial (añadir una entrada por revisión/aprobación, sin inventar)
| Fase | Estado | Evidencia y checkpoint | Aprobación explícita |
|---|---|---|---|
| I01 | APROBADA | Auditoría, rama y diff local; 45/45; kit 161 archivos y hash verificado; shell 292 768 bytes | 30/11/2026, «Continua» |
| I02 | APROBADA CON AJUSTE PENDIENTE | Fuentes OFL, marca e iconos; `75025c5`, shell v39, 46/46. Proporción/espaciado del logo quedan para archivos corregidos por el usuario. | 30/11/2026, «Continuemos con lo demás… sigamos con la siguiente faceta» |
| I03 | APROBADA CON AJUSTES PENDIENTES | Cuatro paletas y logos, shell v41, 49/49, Chromium offline con tema y CRC 125,50 persistentes; rama pública `saldo/i03-preview` en `saldo-preview`. Usuario configuró Pages y revisó apariencias; verificación remota de este entorno bloqueada por red. | 01/12/2026, «Ya lo logré… podemos seguir con el siguiente paso… todo se ve muy bien. Además de la aplicación de los aspectos» |
| I04A | EN_REVISION | Navegación superior, Registrar central móvil, Planes desde Más, gráficos de Inicio; shell v42, 49/49, navegador 320/390/768/1440, datos y offline. | Pendiente |

Mantener estado real, fecha, archivos relevantes, resumen de pruebas y pendientes. Si se reinicia el contexto, este archivo más PLAN.md y AGENTS.md permiten reanudar sin depender del chat.
