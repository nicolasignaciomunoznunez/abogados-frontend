import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import SelectorHora from './SelectorHora';

const DIAS = [
  { fecha: '2027-01-04', horas: [{ inicio: '2027-01-04T12:00:00.000Z', hora: '09:00', abogadoId: 1 }] },
  { fecha: '2027-01-05', horas: [{ inicio: '2027-01-05T13:00:00.000Z', hora: '10:00', abogadoId: 2 }] },
];

describe('SelectorHora', () => {
  it('cambia de día y entrega la hora con su abogado', () => {
    const onElegir = vi.fn();
    render(<SelectorHora dias={DIAS} valor={null} onElegir={onElegir} />);
    expect(screen.getByRole('button', { name: '09:00' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Martes 5 de enero' }));
    expect(screen.queryByRole('button', { name: '09:00' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '10:00' }));
    expect(onElegir).toHaveBeenCalledWith(DIAS[1].horas[0]);
  });

  it('si el día abierto se queda sin horas, muestra el siguiente', () => {
    const { rerender } = render(<SelectorHora dias={DIAS} valor={null} onElegir={() => {}} />);
    rerender(<SelectorHora dias={DIAS.slice(1)} valor={null} onElegir={() => {}} />);
    expect(screen.getByRole('button', { name: '10:00' })).toBeInTheDocument();
  });
});
