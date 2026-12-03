/*
  Galería del apartado 04_Conciertos.

  Para añadir el material:
  1. Copia las fotos y los vídeos en assets/conciertos/
  2. Añade una línea por archivo aquí abajo, en el orden en que quieras que salgan.
     - Foto:  { tipo: "foto",  src: "assets/conciertos/nombre.jpg", alt: "Sala Marearock, 2025" },
     - Vídeo: { tipo: "video", src: "assets/conciertos/nombre.mp4", poster: "assets/conciertos/nombre.jpg" },
       (poster es opcional: es la imagen que se ve antes de que cargue el vídeo)

  Tamaño en la rejilla (opcional): cada diapositiva es una rejilla de 4 columnas × 2 filas.
     w = columnas que ocupa (1–4), h = filas (1–2). Sin w ni h ocupa 1×1.
     Cuando un elemento ya no cabe, se crea otra diapositiva de galería sola.
  mini (opcional): versión pequeña de la foto para la rejilla; en el visor se abre src.
  previa (opcional): vídeo corto y ligero sin sonido para la rejilla; en el visor se abre src con sonido.
*/
const C = "assets/conciertos/";
window.CONCIERTOS = [
  // diapositiva 1
  { tipo: "video", src: C + "video-carmona.mp4", previa: C + "video-carmona-previa.mp4", poster: C + "video-carmona.jpg", w: 2, h: 2 },
  { tipo: "foto", src: C + "foto-halo-escenario.jpg", mini: C + "foto-halo-escenario-mini.jpg", alt: "Carmona en el escenario de Halö Club" },
  { tipo: "foto", src: C + "foto-halo-publico.jpg", mini: C + "foto-halo-publico-mini.jpg", alt: "Carmona frente al público en Halö Club" },
  { tipo: "foto", src: C + "foto-publico-1.jpg", mini: C + "foto-publico-1-mini.jpg", alt: "Público del concierto" },
  { tipo: "foto", src: C + "foto-urban.jpg", mini: C + "foto-urban-mini.jpg", alt: "Carmona de espaldas con luz violeta" },
  // diapositiva 2
  { tipo: "video", src: C + "video-primer.mp4", poster: C + "video-primer.jpg", w: 1, h: 2 },
  { tipo: "foto", src: C + "foto-publico-verde.jpg", mini: C + "foto-publico-verde-mini.jpg", alt: "Carmona cantando ante el público con luces verdes", w: 2 },
  { tipo: "foto", src: C + "foto-retrato.jpg", mini: C + "foto-retrato-mini.jpg", alt: "Carmona cantando con gafas de sol" },
  { tipo: "foto", src: C + "foto-azul.jpg", mini: C + "foto-azul-mini.jpg", alt: "Detalle del escenario con luz azul" },
  { tipo: "foto", src: C + "foto-letrero.jpg", mini: C + "foto-letrero-mini.jpg", alt: "Letrero de Carmona en el escenario" },
  { tipo: "foto", src: C + "foto-movil.jpg", mini: C + "foto-movil-mini.jpg", alt: "Público grabando con el móvil" },
];
