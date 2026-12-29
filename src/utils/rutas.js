// Ruta de esta misma web, o null. El navegador lee "/\otro.cl" y "/<tab>/otro.cl" como otro sitio:
// por eso se compara el origen ya resuelto y no el comienzo del texto.
export const rutaInterna = (valor) => {
  if (!valor?.startsWith('/')) return null;
  try {
    const url = new URL(valor, window.location.origin);
    return url.origin === window.location.origin ? `${url.pathname}${url.search}${url.hash}` : null;
  } catch {
    return null;
  }
};
