import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import ElegirPlan from './ElegirPlan';

const plan = (id, nombre, extra = {}) => ({ id, nombre, descripcion: '', recomendado: false, formaPago: 'contado', porcentajeLitis: null, total: 60000, items: [], ...extra });

describe('ElegirPlan', () => {
  it('muestra el precio de cada plan, marca el elegido y avisa el cambio', () => {
    const onElegir = vi.fn();
    render(<ElegirPlan moneda="CLP" elegidoId={2} onElegir={onElegir} planes={[
      plan(1, 'Asesoría', { items: [{ descripcion: 'Revisión' }] }),
      plan(2, 'Juicio', { recomendado: true, formaPago: 'cuota_litis', porcentajeLitis: 20, total: 0 }),
    ]} />);
    expect(screen.getByRole('radio', { name: /Juicio.*20% de lo que se obtenga/ })).toBeChecked();
    expect(screen.getByText('Recomendado')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: /Asesoría.*\$60\.000.*Revisión/ }));
    expect(onElegir).toHaveBeenCalledWith(1);
  });
});
