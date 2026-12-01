# I03 — Apariencias y tipografía (01/12/2026)

## Alcance y decisiones

- I02 fue aprobada para avanzar el 30/11/2026 con la proporción y el espaciado del logotipo expresamente pendientes de archivos corregidos por el usuario. I03 no altera sus contornos. El icono instalable sigue fijo en Editorial claro.
- `styles/theme.css` aplica exclusivamente los tokens ec/hc/ed/hd del SALDO Essential Design Kit v1.0 corregido. La selección en Más muestra una vista inmediata; «Aplicar apariencia» persiste. La marca vertical cambia con la familia Editorial/Horizonte y claro/oscuro. La interfaz usa DM Sans local; importes destacados usan Bodoni Moda 600 y muestran decimales menores sin modificar el valor accesible completo.
- Un conjunto nuevo inicia en Editorial claro. Los valores anteriores `light`, `dark` y `system` siguen siendo válidos y se resuelven sin reescribir el estado: acento Bosque → Horizonte; Azul, Ciruela y Terracota → Editorial. Claro/oscuro siguen la opción anterior; `system` sigue el sistema. El acento anterior se conserva en el estado y los respaldos pero no se usa para recolorear la paleta oficial. Al aplicar una de las cuatro apariencias, solo cambia `theme`. El esquema de datos permanece en v6.
- Se versionaron app, módulos dependientes y precaché de forma coherente. Shell v41: 36 entradas (35 archivos más `./`), 529 840 bytes de archivos sin comprimir. No hay límite fijo.

## Verificación

- `npm test`: 49/49. Pruebas focalizadas: resolución de cuatro temas, mapeo anterior sin pérdida, conjunto nuevo Editorial claro, cambio de preferencia sin alterar colecciones financieras y cierre del shell. Sintaxis de JS modificados y `git diff --check`: correctos.
- Contraste calculado para pares principales del kit (texto sobre papel y fondo, texto secundario sobre papel, selección sobre superficie suave): el mínimo de las cuatro apariencias es 5,57:1 para texto secundario y 7,20:1 para texto principal sobre papel. No sustituye una auditoría completa de todos los estados.
- Chromium, origen sintético `127.0.0.1:4194`: se observaron las cuatro paletas y exactamente una variante de logo visible en cada una; Horizonte oscuro aplicado persistió tras recarga. Shell v41 controló la página y esta recargó sin servidor, conservando tema y logo. Un fondo sintético CRC 125,50 se guardó y mostró `₡125,50`; el DOM separó `,50` en tamaño menor y mantuvo la etiqueta accesible completa. No se usaron datos reales.

## Pendientes de revisión

- Revisar las cuatro apariencias en móvil y escritorio, foco, zoom 200 %, importes largos y `₡`, y el icono instalado. El ajuste manual de proporciones/espaciado del logotipo sigue pendiente de archivos del usuario.
- El usuario autorizó un repositorio público separado para previsualizar cada fase en GitHub Pages, conservando el repositorio original para la versión final. No se ha creado ni publicado aún: falta un repositorio vacío de destino con acceso de escritura. El conector GitHub disponible no crea repositorios y `gh` en este entorno no tiene credencial válida. I03 queda BLOQUEADA para revisión hasta contar con ese destino.
