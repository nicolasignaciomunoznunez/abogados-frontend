import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import BotonWhatsapp from './BotonWhatsapp';
import { useEstudioStore } from '../../stores/estudioStore';

const conNumero = (whatsapp) => useEstudioStore.setState({ estudio: { nombre: 'DJN', horasRespuesta: 24, whatsapp } });
const texto = () => new URL(screen.getByRole('link').href).searchParams.get('text');

describe('BotonWhatsapp', () => {
  beforeEach(() => conNumero('56937492604'));

  it('abre el chat del estudio con el código de la consulta', () => {
    render(<BotonWhatsapp codigo="CON-2026-0001" />);
    expect(screen.getByRole('link').href).toMatch(/^https:\/\/wa\.me\/56937492604\?text=/);
    expect(texto()).toBe('Hola, les escribo por mi consulta CON-2026-0001.');
  });

  it('distingue la cotización y tiene un mensaje general sin código', () => {
    const { rerender } = render(<BotonWhatsapp codigo="COT-2026-0003" />);
    expect(texto()).toBe('Hola, les escribo por mi cotización COT-2026-0003.');
    rerender(<BotonWhatsapp flotante />);
    expect(texto()).toBe('Hola, vengo de la web y quiero hacer una consulta.');
  });

  it('no aparece si el estudio no tiene número', () => {
    conNumero(null);
    render(<BotonWhatsapp />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
