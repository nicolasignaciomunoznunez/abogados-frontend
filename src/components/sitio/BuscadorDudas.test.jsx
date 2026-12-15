import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import BuscadorDudas from './BuscadorDudas';

vi.mock('../../services/estudio', () => ({
  publico: {
    buscarFaq: vi.fn(async () => ({
      busquedaId: 7,
      resultados: [{ id: 1, pregunta: '¿Cuánto demora un divorcio?', respuesta: 'Entre 2 y 4 meses.', servicioSugeridoId: 3, servicioSugerido: 'Divorcio de común acuerdo', area: 'Familia' }],
    })),
    feedbackFaq: vi.fn(async () => ({ success: true })),
  },
}));

describe('BuscadorDudas', () => {
  it('muestra la respuesta, pide feedback y enlaza a cotizar el servicio', async () => {
    const { publico } = await import('../../services/estudio');
    render(<MemoryRouter><BuscadorDudas /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText('Escribe tu duda'), { target: { value: 'divorcio' } });
    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }));

    expect(await screen.findByText('Entre 2 y 4 meses.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Cotizar: Divorcio/ })).toHaveAttribute('href', '/cotizar?servicio=3&busqueda=7');

    fireEvent.click(screen.getByRole('button', { name: 'Sí' }));
    expect(publico.feedbackFaq).toHaveBeenCalledWith(1, true, 7);
    expect(screen.getByText('¡Gracias por tu respuesta!')).toBeInTheDocument();
  });
});
