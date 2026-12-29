// En el build pide al navegador que se conecte a la API apenas lee el HTML, sin esperar al
// JavaScript: los precios y las áreas llegan antes. Solo si la API está en otro dominio.
import { loadEnv } from 'vite';

export default function conexionApi() {
  let config;
  return {
    name: 'conexion-api',
    apply: 'build',
    configResolved(c) { config = c; },
    transformIndexHtml() {
      const { VITE_API_URL: api } = { ...loadEnv(config.mode, config.root, 'VITE_'), ...process.env };
      if (!/^https?:\/\//.test(api || '')) return [];
      return [{ tag: 'link', attrs: { rel: 'preconnect', href: new URL(api).origin, crossorigin: true }, injectTo: 'head-prepend' }];
    },
  };
}
