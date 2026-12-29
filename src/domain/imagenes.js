// Fotos de la web (public/img). Son de bancos gratuitos con uso comercial: origen y autor
// en public/img/CREDITOS.md. No mostrar a personas de banco de imágenes como si fueran el equipo.
const AREAS_CON_FOTO = ['familia', 'laboral', 'civil', 'penal', 'comercial', 'inmobiliario', 'herencias', 'consumidor', 'tributario', 'migratorio'];

// Un área creada en el panel que no tenga foto propia usa la general
export const fotoArea = (slug) => `/img/areas/${AREAS_CON_FOTO.includes(slug) ? slug : 'general'}.webp`;

// Miniaturas (listas compactas): el navegador elige la chica si la foto se ve chica
export const fotoAreaSet = (slug) => {
  const foto = fotoArea(slug);
  return `${foto.replace('.webp', '-480.webp')} 480w, ${foto} 800w`;
};

// Respaldo WebP de las fotos anchas. Lo normal es que se use el AVIF de components/sitio/FotoAncha.jsx
export const fotoAncha = (nombre) => ({
  src: `/img/inicio/${nombre}-800.webp`,
  srcSet: `/img/inicio/${nombre}-800.webp 800w, /img/inicio/${nombre}-1600.webp 1600w`,
  sizes: '100vw',
});
