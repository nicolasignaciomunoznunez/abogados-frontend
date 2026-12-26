import { describe, expect, it } from 'vitest';
import { enlaceWhatsappCliente } from './whatsapp';

const enlace = (telefono) => enlaceWhatsappCliente({ telefono, nombre: 'Rosa', codigo: 'CON-2026-0001' }, 'DJN Abogados');

describe('enlaceWhatsappCliente', () => {
  it('abre el celular del cliente con el saludo escrito', () => {
    const url = new URL(enlace('9 1234 5678'));
    expect(url.pathname).toBe('/56912345678');
    expect(url.searchParams.get('text')).toBe('Hola Rosa, te escribo de DJN Abogados por tu consulta CON-2026-0001.');
  });

  it('no aparece con un fijo o sin teléfono', () => {
    expect(enlace('+56 2 2345 6789')).toBeNull();
    expect(enlace(null)).toBeNull();
  });
});
