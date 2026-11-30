# Configuración de modelos (30/11/2026)
Recomendaciones, no requisitos de cuenta. Seleccionar en el cliente Codex cuando estén disponibles. Sol=GPT-6.2 Sol; Luna=GPT-6 Luna; Terra=GPT-6.1 Terra; Astra=GPT-6.2 Astra. Si faltan, usar modelo de codificación equivalente, Medio. Fast/Pro/Extra High desactivados de forma habitual. Cambios de modelo manuales y preferiblemente en un checkpoint. Un agente principal; no /goal global. No bajar razonamiento si pone en riesgo datos. Escalar tras fallo reproducible que no se resuelva en 1–2 intentos razonables; reportar en vez de bucle indefinido.

| Fase | Modelo / esfuerzo | Capacidad principal |
|---|---|---|
| I01 | Sol Medio | terminal, Git, tests |
| I02 | Sol Medio | fuentes/licencias, SVG, PWA |
| I03 | Sol Medio | CSS y preferencias |
| I04A/B | Sol Medio | UI y formularios, navegador |
| I05 | Luna Bajo | mapeo mecánico; Sol Medio si cambia renderizado complejo |
| I06 | Sol Medio | eventos, CSS, privacidad |
| I07 | Luna Bajo | recursos, WebP, caché; Sol Medio si afecta SW complejo |
| I08A | Sol Medio | extracción lógica y contenido |
| I08B | Sol Alto | transacciones, integridad y pruebas |
| I09A | Sol Alto | recuperación local, restauración |
| I09B | Sol Alto | OAuth y versiones remotas |
| I10 | Sol Alto | regresiones, offline, accesibilidad |

Terra Medio opcional para revisión visual específica, no segundo agente permanente. Astra Alto solo ante problema crítico complejo (migración, seguridad, concurrencia, integridad) o auditoría focalizada no resuelta; no iniciar reescritura. En fase de revisión humana no hay consumo necesario. No estimar ahorro porcentual sin métricas reales; uso de Codex depende de cuenta, modelo y contexto. Mantener informe breve, leer archivos por fase, recortar logs y evitar repetir historial. Usar /compact solo si está disponible y el contexto crece; si se reinicia, usar ESTADO.md. Las pruebas completas son obligatorias, no un gasto prescindible.
Fuentes oficiales: https://developers.openai.com/api/docs/guides/model-selection ; https://developers.openai.com/cookbook/examples/codex/iterating-development-workflows-with-codex
