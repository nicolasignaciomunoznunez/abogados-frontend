import { describe, it, expect } from 'vitest';
import { rutaInterna } from './rutas';

describe('rutaInterna', () => {
  it('acepta rutas de esta web', () => {
    expect(rutaInterna('/panel/casos/3?ver=1#fechas')).toBe('/panel/casos/3?ver=1#fechas');
  });

  it('rechaza lo que el navegador abriría en otro sitio', () => {
    for (const v of [null, '', 'panel', 'https://otro.example', '//otro.example', '/\\otro.example', '/\t/otro.example', '/\n/otro.example', 'javascript:alert(1)']) {
      expect(rutaInterna(v), JSON.stringify(v)).toBeNull();
    }
  });
});
