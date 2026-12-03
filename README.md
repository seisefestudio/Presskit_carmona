# Presskit Carmona (web)

Presentación web animada del presskit de Carmona, con la misma maquetación que `fuente/Presskit_Carmona.pdf` (creado el 3 dic 2026).

## Cómo verla
- Doble clic en `index.html` (funciona sin servidor), o `npx serve .` dentro de esta carpeta.

## Qué hace
- **Portada**: la cara roja late (animación de escala) y es un botón que lleva al índice. Arriba a la izquierda el texto «Presskit_carmona» y a la derecha el correo de contacto (`mailto:`).
- **Índice**: cada título es un botón que lleva a su apartado; peso regular y engorda al pasar el cursor. Indicador animado de «desliza hacia abajo».
- **Resto**: se recorre deslizando. Al entrar y salir cada diapositiva, los textos aparecen y se van con desenfoque y desplazamiento escalonado, y las imágenes con un efecto cortina.
- **04_Conciertos**: galería en dos diapositivas con visor (fotos y vídeos, teclado y gesto de deslizar). 9 fotos y 2 vídeos del material de Ángel (3 dic 2026), optimizados para web; los originales están en el zip `04_Conciertos-20261203T221520Z-1-001.zip`.

## Añadir fotos y vídeos de los conciertos
1. Copia los archivos en `assets/conciertos/`.
2. Lista cada archivo en `conciertos.js` (hay ejemplos dentro). Cada diapositiva es una rejilla de 4×2 y cada elemento puede ocupar varias celdas (`w`, `h`); lo que no cabe pasa a otra diapositiva.
3. Fotos: a 2400 px máx. (`nombre.jpg`) y 1100 px para la rejilla (`nombre-mini.jpg`). Vídeos: H.264 con `+faststart`; si pesan mucho, añade una `previa` corta sin sonido para la rejilla.

## Notas
- `foto-movil.jpg` y `foto-movil-mini.jpg` (última foto de la galería) están girados 90° a la izquierda directamente en el archivo.

## Estructura
- `index.html`, `estilos.css`, `app.js`: la web.
- `assets/slides.js`: posiciones exactas de textos e imágenes sacadas del PDF (no editar a mano).
- `assets/img/`: recortes de las imágenes del PDF a 2x. `assets/cara.svg` y `assets/texto-logo.svg`: logo vectorial de la portada.
- `herramientas/extraer.py`: regenera `assets/` si cambia el PDF: `python herramientas/extraer.py fuente/Presskit_Carmona.pdf .` (necesita pdfplumber, Pillow y poppler).

## Ojo
- La fuente ABC Favorit es la versión **Trial** del paquete de InDesign: para publicar la web hace falta la licencia web de Dinamo.
- Se respeta el contenido del PDF tal cual, incluidas dos cosas que parecen erratas: el título «02_Remaissance» de la página 5 y que Level Up enlaza a la misma URL de Spotify que Million Dollar Hoe.
