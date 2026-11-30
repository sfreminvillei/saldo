# I01 — Auditoría y preparación (30/11/2026)

## Base y alcance

- Checkout inicial limpio en `work`, commit `2a16a11323914d9572a1bc5b87d97843387ef25f` (merge del 30/11); `origin/main` apunta al mismo commit. `package.json` declara 0.9.0, pero el checkout incluye iteraciones posteriores al snapshot histórico del 29/11. Se creó la rama local no publicada `implementacion/i01-auditoria`.
- Node v24.22.3 satisface >=20.11. HTML/CSS/JS sin dependencias de ejecución. No se alteraron `index.html`, `src/`, `styles/`, `sw.js`, manifest, IndexedDB ni cálculos.
- Leídos AGENTS original, STATUS, FEATURE_MATRIX, plan histórico, `package.json`, `sw.js`, prueba del shell, decisiones y guía de integración del kit, y brief creativo pertinente. El plan histórico conserva funciones pendientes; no se presume que el kit las implemente.

## Fuente aprobada e inventario

- Única fuente visual: `fuentes/SALDO-Essential-Design-Kit-v1.0-corregido.zip`, SHA-256 `ecd36b96833214e1d8bd5fc851fcfd69c65362fa8f1c2294dac24d92be192985`; coincide con el ZIP independiente aportado. Los tres hashes de `fuentes/SHA256SUMS.txt` pasan. El paquete contiene 161 archivos; copia extraída solo para referencia en `/workspace/saldo-reference/SALDO-Essential-Design-Kit-v1.0/`, fuera de la app. No se copió la galería `index.html` a SALDO.
- Distribución: 72 SVG de Aldo (18 por apariencia), 60 SVG de iconos (15 por apariencia) y sprite, 8 WebP y su inventario, 10 archivos de marca, tokens CSS, módulo `js/aldo.js` y documentación/galería. El kit no incluye archivos de Bodoni Moda ni DM Sans; los SVG del wordmark son plantillas con texto.
- Precedencia creativa: `docs/DECISIONES-VIGENTES.md` del kit sustituye mercurio e ilustración vectorial plana del brief. Se mantienen marca vertical, icono claro fijo, cuatro apariencias, Aldo por eventos y las cuatro ilustraciones WebP aprobadas. No se incorporaron recursos visuales aún.

## Mapeo previsto, sujeto a cada fase

| Fuente del kit | Destino previsto en app | Fase |
|---|---|---|
| `marca/` y fuentes oficiales externas verificadas | `assets/saldo/marca/`, `assets/saldo/fuentes/`, manifest e iconos instalables | I02 |
| `css/saldo-tokens.css` | capa aislada en `styles/` y preferencias existentes | I03 |
| Galería `index.html` como referencia, sin copiarla | `index.html`, `src/app.js`, `styles/app.css` | I04A–I04B |
| `iconos/{ec,hc,ed,hd}/` | `assets/saldo/iconos/` y hosts de navegación/fondos | I05 |
| `aldo/{ec,hc,ed,hd}/`, `js/aldo.js` | `assets/saldo/aldo/` y hosts dedicados | I06 |
| `ilustraciones/*.webp` y variantes `-480` | `assets/saldo/ilustraciones/` | I07 |

Las rutas finales se decidirán en la fase correspondiente sin sustituir recursos ni ampliar su alcance. Brújula y respaldo funcional pertenecen a I08–I09; sus fuentes históricas no gobiernan la identidad visual.

## Línea base offline y retirada del límite

- `sw.js`: caché `saldo-shell-v35`, 24 entradas (23 recursos de archivo más `./`). Los 23 archivos suman **292 768 bytes sin comprimir**; `./` vuelve a solicitar la página de 3 750 bytes, por lo que el contenido precargado ronda 296 518 bytes antes de metadatos de caché. No se midió cuota real del navegador ni tiempos de carga, navegación u operaciones en I01.
- El único test que imponía 500 KB era `tests/sw-assets.test.js` (`bytes < 500_000`). Se retiró la aserción fija por instrucción expresa del usuario y se mantuvieron el cierre de importaciones, la ausencia de duplicados y la existencia de recursos; ahora también se exige contenido no vacío. Los recuentos históricos en informes no son límites vigentes. El plan histórico quedó marcado como superado en este punto.
- Estrategia para I02–I07: fuentes WOFF2 locales con pesos/cobertura necesarios, WebP del kit y variantes adaptativas, rutas relativas, versión coherente entre HTML/importaciones/SW, caché local de todo recurso requerido sin conexión y carga diferida de lo no crítico. Medir tamaños y rendimiento real, sin cifra máxima ni recorte arbitrario de calidad.

## Verificación y pendientes

- `npm test` inicial: 45/45 aprobado. Chromium compartido abrió la app en origen local con perfil vacío: se vieron Inicio, navegación, estado «Guardado en este dispositivo» y el llamado a crear primer fondo. No se crearon datos de prueba. La primera captura mediante Chromium headless no se produjo; se usó la vista compartida. Una inspección visual inicial no prueba offline, rendimiento ni flujos.
- Pendientes heredados: otros flujos Firefox, móvil físico, WCAG completa, cuota llena, Drive real y cifrado opcional. Para I02 faltan obtener/verificar fuentes y licencias oficiales y comprobar cobertura de ₡. `STATUS.md` decía que la iteración local no estaba publicada, pero el checkout actual y `origin/main` coinciden; no se comprobó el contenido servido por Pages.
- No hay bloqueo para revisar I01. No publicar ni avanzar a I02 antes de aprobación explícita. El diff local de la rama sirve como checkpoint reversible hasta su aprobación.
