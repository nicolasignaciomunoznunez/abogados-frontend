// En el build agrega a dist/_headers (Cloudflare Pages) las cabeceras que protegen la web.
// La política de contenido solo deja cargar lo de aquí: un script inyectado no corre ni puede
// mandar la sesión a otro sitio. Si se agrega un servicio externo, hay que sumarlo a la política.
import fs from 'node:fs';
import path from 'node:path';

export const politica = (apiUrl) => {
  const api = /^https?:\/\//.test(apiUrl || '') ? ` ${new URL(apiUrl).origin}` : '';
  return [
    "default-src 'self'",
    "script-src 'self'",
    // react-hot-toast y los style={} de React necesitan estilos en línea
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    // Las fotos del equipo pueden estar en cualquier sitio https
    "img-src 'self' data: blob: https:",
    `connect-src 'self'${api}`,
    // Vista previa del PDF en el editor de cotizaciones
    'frame-src blob:',
    // Pago del abono: el formulario va a Webpay
    "form-action 'self' https://*.transbank.cl",
    // Chrome muestra los PDF como objeto dentro del iframe
    'object-src blob:',
    "base-uri 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
};

export const cabeceras = (apiUrl) => `/*
  Content-Security-Policy: ${politica(apiUrl)}
  Strict-Transport-Security: max-age=15552000
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
`;

export default function cabecerasSeguridad() {
  let config;
  return {
    name: 'cabeceras-seguridad',
    apply: 'build',
    configResolved(c) { config = c; },
    async closeBundle() {
      const { loadEnv } = await import('vite'); // aquí y no arriba: vite no carga en jsdom (pruebas)
      const env = { ...loadEnv(config.mode, config.root, 'VITE_'), ...process.env };
      fs.appendFileSync(path.resolve(config.root, config.build.outDir, '_headers'), `\n${cabeceras(env.VITE_API_URL)}`);
    },
  };
}
