# Estado de implementación — fuente persistente
- Iniciativa: SALDO Essential Design Kit v1.0 corregido + Brújula + respaldo.
- Fase actual: mejora posterior a I10 concluida — inicio guiado, guardado y ojo; APK 0.9.2.
- Estado: APROBADA por el usuario («Continuemos», 03/12/2026) y publicada en `sfreminvillei/saldo` `main`. I10 sigue aprobada. La prueba real de Drive continúa diferida y no se declara verificada.
- Última fase aprobada: mejora posterior a I10 (03/12/2026, implementación `6a21583`).
- Siguiente paso: no hay otra fase definida en PLAN.md. La revisión de APK en Android físico, Pages y la prueba real de Drive permanecen como seguimientos pendientes; Drive fue diferido por decisión del usuario.
- Rama / base / checkpoint: publicación desde `implementacion/i10-moneda-predeterminada`; vista previa `saldo/i10-moneda-preview` en `sfreminvillei/saldo-preview`. `origin/main` estaba en `2a16a11` al preparar la publicación; avance normal sin force push.
- Evidencias / pruebas / pendientes: I10 70/70; publicación 71/71, Android Gradle y Lint correctos, APK firmada y 133 recursos incluidos. `main` confirmó `f823a56`, flujo de verificación de GitHub exitoso y SHA-256 de descarga idéntico. Ver `REPORTE-I10.md` y `REPORTE-PUBLICACION.md`. Drive real diferido y **no verificado**; Android físico y Pages visual pendientes. Shell web v63.
- Mejora de inicio guiado: `npm test` 72/72; Chromium 320–1440 px, omisión, moneda persistente, plantilla de Brújula y recarga offline; APK 0.9.1 con 134 recursos, firma de actualización coincidente. `main` confirmó `e619d7b`, APK remota idéntica y flujo «Verificar SALDO» exitoso. Ver `REPORTE-INICIO-GUIADO.md`. La revisión física y la aprobación visual del usuario siguen pendientes.
- Corrección aprobada: confirmación local movida a Más → Guardado, ojo del sidebar a la izquierda y 40 px; aviso de borrador/error conservado. 72/72, Chromium 390/900/1440 con fondo sintético, ocultar/mostrar y APK 0.9.2 verificados localmente. `main` confirmó `6a21583`, APK remota con hash idéntico y flujo «Verificar SALDO» exitoso. Ver `REPORTE-INICIO-GUIADO.md`.
- Autorización de publicación: el usuario ordenó explícitamente publicar la versión aprobada en `sfreminvillei/saldo` `main` y agregar una APK instalable para Android (03/12/2026). El repositorio de vista previa queda como historial de revisión.

## Expansión editorial complementaria
- Solicitud nueva (02/12/2026): EXT-A → EXT-B → EXT-C → EXT-D, sin sustituir el plan maestro ni aprobar I07 automáticamente.
- EXT-A **APROBADA** por el usuario tras revisar la galería («Sí, lo revisé y me gustaría que lo aplicaras en la página»); checkpoint `aae8e1e`.
- EXT-B **APROBADA**: el usuario revisó la página y pidió continuar («Sí se ve bien continúa con la siguiente fase»); checkpoint `1a3041a`.
- EXT-C **APROBADA**: el usuario revisó las imágenes y pidió seguir («Todo se ve bien. Podemos seguir con la siguiente»); checkpoint `9c2f53d`. Imágenes adicionales quedaron como idea futura, sin ampliar esta expansión.
- EXT-D **APROBADA** por el usuario el 02/12/2026 («Sí, quedó bien, quedó excelente. Entonces ya apruebo esta faceta»), checkpoint `3822853`, rama de prueba `saldo/ext-d-ajuste-preview`. Guía sin ilustraciones próximas duplicadas, brújula en Modo de uso, respaldo y Drive reunidos, gráfico diario con fechas y pico. `npm test` 52/52; cuatro apariencias, anchos 320–1440, privacidad y recarga offline comprobados en Chromium. Shell v53: 131 recursos / 7 111 130 bytes sin comprimir (sin contar la entrada raíz). La aprobación de EXT-D no aprueba I07 automáticamente.
- Ajuste solicitado tras EXT-D: referencias monetarias del eje Y de Gasto diario implementadas en el cierre de I07; importes exactos, privacidad y diseño adaptable conservados.
- Referencia fuera del repositorio: `/workspace/saldo-reference/expansion/paquete/SALDO-Expansion-Ilustraciones-v1.0/`. Diez obras nuevas: nueve usadas tras la corrección de EXT-D, una alternativa no copiada; ocho WebP v1 idénticos a los aprobados. Pendiente logotipo oficial de Google Drive (no incluido en el paquete).
- La composición horizontal de Planificación se resolvió en EXT-C y fue revisada por el usuario.
- Empaquetado APK: antes estaba pospuesto; el usuario lo autorizó expresamente para esta publicación. La APK incluye los recursos web locales y usa IndexedDB separado del navegador. Firma de depuración; el funcionamiento físico y Drive en Android esperan revisión.

## Historial (añadir una entrada por revisión/aprobación, sin inventar)
| Fase | Estado | Evidencia y checkpoint | Aprobación explícita |
|---|---|---|---|
| I01 | APROBADA | Auditoría, rama y diff local; 45/45; kit 161 archivos y hash verificado; shell 292 768 bytes | 30/11/2026, «Continua» |
| I02 | APROBADA CON AJUSTE PENDIENTE | Fuentes OFL, marca e iconos; `75025c5`, shell v39, 46/46. Proporción/espaciado del logo quedan para archivos corregidos por el usuario. | 30/11/2026, «Continuemos con lo demás… sigamos con la siguiente faceta» |
| I03 | APROBADA CON AJUSTES PENDIENTES | Cuatro paletas y logos, shell v41, 49/49, Chromium offline con tema y CRC 125,50 persistentes; rama pública `saldo/i03-preview` en `saldo-preview`. Usuario configuró Pages y revisó apariencias; verificación remota de este entorno bloqueada por red. | 01/12/2026, «Ya lo logré… podemos seguir con el siguiente paso… todo se ve muy bien. Además de la aplicación de los aspectos» |
| I04A | APROBADA CON CORRECCIÓN ASIGNADA A I04B | Navegación superior, Registrar central móvil, Planes desde Más, gráficos de Inicio; shell v42, 49/49, navegador 320/390/768/1440, datos y offline. | 01/12/2026, «Ya lo revisé en el Teléfono y se ve bien… el selector de la fecha es más largo… podemos seguir» |
| I04B | APROBADA CON AJUSTES ASIGNADOS A I05 | Fondos compactos, movimientos individuales, Más modular; Fecha, anillo frente a fondos, lateral fijo con ojo, marca/eslogan a la derecha; shell v47, 49/49, navegador y offline. | 01/12/2026, «excelente, mucho mejor… puedes adaptar con la siguiente faceta» |
| I05 | APROBADA CON RETOQUES ASIGNADOS A I06 | Iconos oficiales 15×4, filtros/botones horizontales, crédito; shell v48, 50/50, navegador y offline. | 02/12/2026, «me gusta mucho… los iconos se quedan bien… como falta la siguiente faceta» |
| I06 | APROBADA | Aldo oficial, ojo/crédito centrados, cifras Bodoni 700; shell v49, 50/50, navegador y offline. | 02/12/2026, «OK, apruebo esta versión, sigamos pues con la siguiente faceta» |
| I07 | APROBADA | Ilustraciones oficiales WebP, variantes 480; EXT-D validó su disposición. Cierre con eje Y, shell v54, 52/52; `REPORTE-I07.md`. | 02/12/2026, «Termina de aplicar lo que quedó pendiente de esa faceta I07… si no, pues ya la aprobás»; criterios verificados. |
| I08A | APROBADA | Brújula nativa corregida: Inicio/Aprender unidos, anillo por categoría; shell v56, 58/58; checkpoint `5af3917`. | 03/12/2026, «ya está aprobada, pues esta faceta» |
| I08B | APROBADA | Fondos vacíos, metas independientes y plantilla de ingreso; shell v57, 59/59; checkpoint `e8a3790`. | 03/12/2026, «doy por aprobado esta faceta» |
| I09A | APROBADA | Respaldo/recuperación y eliminación en cascada con `BORRAR`; shell v59, 64/64; checkpoint `2e5d6ac`, `REPORTE-I09A.md`. | 03/12/2026, «Se ve bien, apruebo esta versión y seguimos» |
| I09B | APROBADA CON PRUEBA REAL DIFERIDA | Drive opcional endurecido; shell v61, 67/67; checkpoint `78f7714`, `REPORTE-I09B.md`. Conexión real no verificada. | 03/12/2026, «No debería estar bloqueada. Pasemos a la siguiente. Eso de Google Drive lo vamos a revisar después…» |
| I10 | APROBADA | Validación integral y corrección de moneda predeterminada; shell v62, 70/70, Chromium y offline; checkpoint `94efa70`, `REPORTE-I10.md`. | 03/12/2026, «Si, lo apruebo» |

Mantener estado real, fecha, archivos relevantes, resumen de pruebas y pendientes. Si se reinicia el contexto, este archivo más PLAN.md y AGENTS.md permiten reanudar sin depender del chat.
