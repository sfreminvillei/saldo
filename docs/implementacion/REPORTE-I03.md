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
- El usuario autorizó usar su repositorio público `sfreminvillei/Sanident` como destino de prueba. Se verificó que `main` contiene la página Sanident original (`9a171fd`) y se conservó sin cambios. SALDO I03 se subió a `saldo/i03-preview`; una rama separada `deploy/sanident-pages` intentó activar Pages tras ejecutar las pruebas. La ejecución `46692074949` falló en `actions/configure-pages@v5`: `Resource not accessible by integration` al crear el sitio. El conector GitHub tiene acceso al repositorio, pero no expone renombrado ni configuración de Pages, y Cloud Browser sigue sin sesión. Por tanto, aún no hay URL pública de demo ni se ha renombrado Sanident. I03 permanece BLOQUEADA hasta habilitar Pages y verificar el despliegue. `npm test` repetido tras subir la rama: 49/49.

## Resolución posterior (01/12/2026)

El usuario renombró el destino a `sfreminvillei/saldo-preview`, configuró GitHub Pages desde la rama de prueba, revisó las apariencias y autorizó seguir con I04A. Señaló el signo de colones como ajuste pendiente, además del logotipo. El entorno confirmó el cambio de nombre por GitHub, pero no pudo abrir `github.io` por restricción de red; la revisión pública es evidencia comunicada por el usuario, no una comprobación remota propia.
