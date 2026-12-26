import { describe, expect, it } from 'vitest';
import { esLink, fechaLarga, separarFechas } from './casos';

describe('casos', () => {
  it('separa próximas y pasadas; hoy cuenta como próxima', () => {
    const f = ['2026-01-05', '2026-02-10', '2026-03-01', '2026-04-01'].map((fecha) => ({ fecha }));
    const { proximas, pasadas } = separarFechas(f, '2026-03-01');
    expect(proximas.map((x) => x.fecha)).toEqual(['2026-03-01', '2026-04-01']);
    expect(pasadas.map((x) => x.fecha)).toEqual(['2026-02-10', '2026-01-05']);
  });

  it('escribe la fecha larga sin correrse de día', () => {
    expect(fechaLarga('2027-03-10')).toMatch(/miércoles.*10 de marzo de 2027/);
  });

  it('solo enlaza links web', () => {
    expect(esLink('https://meet.example.com/abc')).toBe(true);
    expect(esLink('javascript:alert(1)')).toBe(false);
    expect(esLink('Av. Pedro Montt 1606, Santiago')).toBe(false);
  });
});
