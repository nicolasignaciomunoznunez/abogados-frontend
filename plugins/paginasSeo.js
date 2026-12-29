// En el build deja un HTML por cada página de src/domain/seo.js, con su propio título y
// descripción, para Google y para la vista previa al compartir el link. La app es la misma.
// También crea robots.txt y, si se conoce el dominio, sitemap.xml y las URL canónicas.
//
// Dominio: VITE_SITE_URL o, en Vercel, el dominio de producción del proyecto.
import fs from 'node:fs';
import path from 'node:path';
import { loadEnv } from 'vite';
import { SEO } from '../src/domain/seo.js';

const OTRAS_PAGINAS = ['/', '/areas', '/equipo', '/dudas', '/cotizar'];

const escapar = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const reemplazar = (html, patron, nuevo) => {
  if (!patron.test(html)) throw new Error(`paginasSeo: index.html no tiene ${patron}`);
  return html.replace(patron, () => nuevo);
};

export const htmlDePagina = (html, ruta, sitio) => {
  const titulo = escapar(SEO[ruta].titulo);
  const descripcion = escapar(SEO[ruta].descripcion);
  const extra = [
    '<meta property="og:type" content="website" />',
    '<meta property="og:locale" content="es_CL" />',
    `<meta property="og:title" content="${titulo}" />`,
    `<meta property="og:description" content="${descripcion}" />`,
    ...(sitio ? [`<meta property="og:url" content="${sitio}${ruta}" />`, `<link rel="canonical" href="${sitio}${ruta}" />`] : []),
  ].join('\n    ');
  const conDescripcion = reemplazar(html, /<meta name="description"[^>]*>/, `<meta name="description" content="${descripcion}" />`);
  return reemplazar(conDescripcion, /<title>.*?<\/title>/, `<title>${titulo}</title>\n    ${extra}`);
};

export default function paginasSeo() {
  let config;
  return {
    name: 'paginas-seo',
    apply: 'build',
    configResolved(c) { config = c; },
    closeBundle() {
      const salida = path.resolve(config.root, config.build.outDir);
      const env = { ...loadEnv(config.mode, config.root, 'VITE_'), ...process.env };
      const dominio = env.VITE_SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`);
      const sitio = dominio?.replace(/\/+$/, '');
      const html = fs.readFileSync(path.join(salida, 'index.html'), 'utf8');

      for (const ruta of Object.keys(SEO)) {
        const carpeta = path.join(salida, ruta);
        const pagina = htmlDePagina(html, ruta, sitio);
        fs.mkdirSync(carpeta, { recursive: true });
        fs.writeFileSync(path.join(carpeta, 'index.html'), pagina);
        // Cloudflare Pages solo sirve /ruta sin redirigir a /ruta/ (y a otra canónica) si existe ruta.html
        fs.writeFileSync(`${carpeta}.html`, pagina);
      }

      const robots = ['User-agent: *', 'Disallow: /panel', 'Disallow: /mi-cuenta', 'Disallow: /seguimiento/', 'Disallow: /cotizacion/', 'Disallow: /caso/', 'Disallow: /reunion/'];
      if (sitio) {
        const urls = [...OTRAS_PAGINAS, ...Object.keys(SEO).filter((r) => !SEO[r].fueraDelMapa)].map((r) => `  <url><loc>${escapar(sitio + r)}</loc></url>`);
        fs.writeFileSync(path.join(salida, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
        robots.push('', `Sitemap: ${sitio}/sitemap.xml`);
      }
      fs.writeFileSync(path.join(salida, 'robots.txt'), `${robots.join('\n')}\n`);
    },
  };
}
