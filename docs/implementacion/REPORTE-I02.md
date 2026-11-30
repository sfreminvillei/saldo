# I02 — Marca, fuentes e instalación (30/11/2026)

## Recursos y procedencia

- Base aprobada: `fuentes/SALDO-Essential-Design-Kit-v1.0-corregido.zip` (SHA-256 verificado en I01). Los cuatro logos verticales de `assets/saldo/marca/` conservan la geometría y los colores de `marca/logo-vertical-*-texto.svg`; el texto `saldo.` se convirtió a contornos desde Bodoni Moda Black 900, eje óptico 96, con Inkscape 1.4. Los SVG resultantes no contienen nodos `<text>`. No se incorporó la galería del kit a la app.
- Fuente oficial de tipografías: `google/fonts`, commit `3be84ecb1cb6f259e6766badc72d86fcb28f5232`. Bodoni Moda variable 400–900 y DM Sans variable 100–1000 se convirtieron localmente a WOFF2; licencias SIL OFL incluidas en `assets/saldo/fuentes/`. No hay CDN ni dependencia de ejecución.
- Ambas fuentes carecen de U+20A1 (`₡`). Se añadió un subconjunto WOFF2 local de Noto Sans oficial que contiene solo ese glifo, declarado con `unicode-range:U+20A1`, para que la tipografía aprobada conserve todos los demás caracteres. La licencia OFL se incluye. Esta es una reserva tipográfica para un carácter ausente, no un cambio de la fuente principal.
- Conflicto técnico del kit: `marca/favicon.svg`, `marca/icon-maskable.svg` y los PNG entregados omiten `fill="none"` en el grupo de Aldo. El interior queda negro, mientras `aldo/ec/original.svg` y la galería lo muestran marfil. El ZIP original permanece intacto; los derivados locales agregan solo ese atributo y los PNG 192/512 se rasterizaron desde esos SVG corregidos. En el PNG 192, el píxel `(96,72)` cambió de negro a `#F5F1E7`; la forma y la paleta aprobadas se conservan. Revisar visualmente antes de aprobar.

## Integración

- El logo vertical aparece en la barra de escritorio, cabecera móvil y bienvenida de carga. Los temas existentes claro/oscuro eligen variante Editorial clara/oscura sin modificar preferencias ni implementar las cuatro apariencias de I03. El icono instalable conserva Editorial claro en todo momento.
- `manifest.webmanifest` referencia PNG 192/512 `any` y un PNG 512 `maskable` separado. Favicon, manifest, CSS, fuentes y variantes de logo usan rutas relativas. `sw.js` precarga los recursos con shell `v37`; `index.html`, CSS y SW coinciden en versiones. `src/dev-server.js` sirve WOFF2 como `font/woff2`.
- Tamaño medido: shell `v35` antes de I02: 292 768 bytes/23 archivos; shell `v37`: **512 531 bytes/32 archivos** sin comprimir, excluyendo `./` y metadatos de caché. El máximo de 500 KB está retirado; no se recortaron fuentes ni iconos para cumplir una cifra. No se midieron tiempos de carga ni cuota real del dispositivo.

## Verificación y límites

- `npm test` completo, sintaxis y control de versiones/rutas se registran en `docs/TEST_REPORT.md`. Validación con fontTools: WOFF2 correctos, rangos de pesos y `₡` presente en el subconjunto de reserva. Los cuatro logos tienen contornos y no texto dependiente de fuentes. Los PNG tienen formato, dimensiones y propósitos coherentes con el manifest.
- Chromium en origen aislado `127.0.0.1:4190`: Inicio y marca clara visibles; fondo sintético «Prueba I02» CRC 125,50 guardado; cambio a tema oscuro mostró logo Editorial oscuro; recarga sin servidor tras control del SW mantuvo el tema, el logo y el fondo. No se tocaron datos reales. No se comprobó instalación en un dispositivo físico ni iOS/Firefox en I02; usuario debe revisar icono instalado y cotejar la marca con la galería.
- I03 aplicará tipografía a toda la interfaz, cuatro apariencias y política de preferencias. I04 cambiará navegación y disposición general. I02 no modifica cálculos, esquema ni datos financieros.
- Para revisión desde un clon de la rama `implementacion/i02-marca`, el servidor de desarrollo acepta `PORT=4191 npm start`. Abrir `http://127.0.0.1:4191/` usa un origen distinto al `localhost:4173` habitual y evita mezclar datos del navegador; no importar datos reales en la prueba.

## Corrección solicitada durante la revisión

- Se centraron ópticamente Aldo y el wordmark en las cuatro variantes verticales. Aldo creció aproximadamente un 9 % dentro del SVG y el wordmark bajó ligeramente. Se mantuvieron las formas, colores y Bodoni Moda Black 900 del kit, que ya es el peso máximo aprobado.
- En la barra lateral el conjunto pasó de 120 a 150 px de ancho; también se ampliaron las versiones de bienvenida y cabecera móvil. La leyenda pasó de 11 a 12 px. Se redujo el espacio superior de la navegación y la barra permite desplazamiento vertical para conservar los controles en pantallas bajas.
- Shell `v38`: 33 entradas (32 archivos más `./`), 518 178 bytes sin comprimir. Se incrementaron las versiones de CSS y SVG en HTML y precaché para que el ajuste llegue a los navegadores con una versión anterior instalada.
- Revisión visual en Chromium, origen limpio `127.0.0.1:4192`: el logo ampliado se ve centrado y la navegación y el control de privacidad siguen visibles a 1180 × 757. Este ajuste no modifica la paleta verde general de la interfaz, prevista para I03.

## Segunda corrección solicitada durante la revisión

- Rama independiente de comparación: `implementacion/i02-marca-ajuste`, creada desde `implementacion/i02-marca` sin alterar esta última. La corrección anterior dejó a Aldo demasiado grande respecto del wordmark y redujo casi por completo el espacio entre ambos.
- En las cuatro variantes se restauró la escala y posición de Aldo de las plantillas SVG oficiales (`translate(62 4) scale(1.4667)`). El wordmark de contornos Bodoni Moda Black 900 se centró horizontalmente sin deformar sus letras; la composición conserva la marca vertical y sus colores aprobados.
- El ancho de la marca en la barra lateral creció de 150 a 180 px. El wordmark en pantalla es así un 20 % más ancho; Aldo conserva aproximadamente su tamaño visible anterior, y la separación vertical aumenta. También se amplió el mismo recurso en bienvenida y cabecera móvil. Son ajustes de presentación de I02; la interfaz general sigue pendiente de I03/I04.
- Shell `v39`: 33 entradas, 32 archivos, 518 187 bytes sin comprimir. Versiones de CSS y cuatro SVG sincronizadas entre HTML y SW. Chromium en origen limpio `127.0.0.1:4193` mostró la nueva composición en escritorio, con navegación y control de privacidad visibles. Tema oscuro de esta corrección, instalación física y recarga offline específica de v39 quedan para verificación manual; la prueba offline anterior de v37 permanece documentada.
