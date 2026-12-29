import { describe, expect, it } from 'vitest';
import { cabeceras, politica } from '../../plugins/cabeceras';

describe('cabeceras de seguridad', () => {
  it('solo deja conectar con la web y la API configurada', () => {
    expect(politica('https://api.ejemplo.cl/api')).toContain("connect-src 'self' https://api.ejemplo.cl;");
    expect(politica('/api')).toContain("connect-src 'self';");
  });

  it('no permite scripts en línea ni mostrar la web dentro de otra', () => {
    expect(politica()).toContain("script-src 'self';");
    expect(politica()).toContain("frame-ancestors 'none'");
  });

  it('cada cabecera va en una línea, como pide Cloudflare Pages', () => {
    const [ruta, ...lineas] = cabeceras('/api').trimEnd().split('\n');
    expect(ruta).toBe('/*');
    expect(lineas.every((l) => /^ {2}[\w-]+: \S/.test(l) && l.length < 2000)).toBe(true);
  });
});
