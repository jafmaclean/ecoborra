# EcoBorra · Sitio web

Sitio estático (HTML + CSS + JS, sin dependencias) para el shampoo sólido **EcoBorra**, hecho con borra de café reutilizada y menta.

- `index.html`: portada, historia, beneficios, tienda con 3 variantes (Original 80 g, Grande 120 g, Formas 70 g) y cómo usar.
- `canasta.html`: canasta con cantidades, promo de feria y envío. El botón **Proceder al pago está bloqueado** (demo).
- La canasta se guarda en `localStorage`.

## Precios (CLP)
| Producto | Precio |
|---|---|
| Original 80 g | $12.000 (2 × $22.000 · 3 × $30.000) |
| Grande 120 g | $16.000 |
| Formas 70 g (panal, corazón, hoja) | $13.500 |

Envío $3.500, gratis desde $30.000.

## Publicar en GitHub Pages
1. Crea un repositorio nuevo en GitHub (por ejemplo `ecoborra`).
2. Sube el contenido de esta carpeta a la rama `main`.
3. En **Settings → Pages**, elige *Deploy from a branch*, rama `main`, carpeta `/ (root)`.
4. El sitio quedará en `https://TU-USUARIO.github.io/ecoborra/`.
