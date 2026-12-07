# Main Technologies

Sitio web de Main Technologies, empresa de desarrollo de software: servicios, proyectos y contacto.

## Tecnologías

- HTML5 semántico
- CSS3 (variables, grid, modo claro/oscuro)
- JavaScript vanilla (sin dependencias ni build)

## Estructura

```
portafolio/
├── index.html      # Página principal
├── planes.html     # Detalle de cada plan (Básico, Standard, Business)
├── standard.html   # Página propia del plan Standard
├── mainstore.html  # Página completa de mainstore (tienda + panel, Gs. 89.000/mes)
├── css/styles.css  # Estilos
├── js/common.js    # Compartido por las dos páginas (tema, menú, apariciones, WhatsApp)
├── js/main.js      # Solo index.html (menú activo, Servicios con scroll, formulario)
├── assets/brand/   # Isotipo y logo del manual de marca
└── assets/img/     # Imagen para compartir (og-image.jpg), captura del Standard y capturas reales del panel en mainstore/ (sacadas de mainstore-demo.vercel.app)
```

## Ver en local

Levantá un servidor simple:

```bash
python3 -m http.server 8000
```

y entrá a http://localhost:8000

## Personalizar

- **Proyectos:** editá las tarjetas en la sección `#proyectos` de `index.html`, en las dos copias del carrusel (la segunda es la copia visual del bucle).
- **Precios:** editá las tarjetas `.plan-card` en la sección `#precios` de `index.html` el detalle de cada plan en `planes.html` y la página del Standard en `standard.html` (los montos se repiten en los tres archivos).
- **Número de WhatsApp:** cambiá `WHATSAPP_NUMBER` al inicio de `js/common.js` (con código de país, sin `+` ni espacios).
- **Colores y tipografías:** siguen el manual de marca v2.0 (Desktop/guia-marca); las variables están en `:root` de `css/styles.css`.

## Publicar

El sitio está desplegado en Vercel (proyecto `portafolio`) en https://maintechnologies.dev. Al ser estático no necesita build:
desde la carpeta del proyecto, `vercel` publica una vista previa y `vercel --prod` la versión de producción.
