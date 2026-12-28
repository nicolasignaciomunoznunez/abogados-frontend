import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fotoArea } from './imagenes';
import { PROBLEMAS } from './problemas';

describe('fotoArea', () => {
  it('usa la foto general si el área no tiene una propia', () => {
    expect(fotoArea('familia')).toBe('/img/areas/familia.webp');
    expect(fotoArea('derecho-espacial')).toBe('/img/areas/general.webp');
  });

  it('cada foto existe', () => {
    for (const s of ['familia', 'laboral', 'civil', 'penal', 'comercial', 'inmobiliario', 'herencias', 'consumidor', 'tributario', 'migratorio', 'otra']) {
      expect(fs.existsSync(`public${fotoArea(s)}`), s).toBe(true);
    }
  });
});

it('cada problema del inicio tiene su foto', () => {
  for (const p of PROBLEMAS) expect(fs.existsSync(`public${p.foto}`), p.texto).toBe(true);
});
