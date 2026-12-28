import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import PlanesCotizacion from './PlanesCotizacion';
import { planesIniciales, planParaGuardar } from '../../domain/cotizaciones';

const { servicios } = vi.hoisted(() => ({ servicios: vi.fn() }));
vi.mock('../../services/estudio', () => ({ publico: { servicios } }));

const base = { formaPago: 'contado', porcentajeLitis: null, descuento: 0, cuotas: [], items: [{ id: 9, descripcion: 'Demanda', cantidad: 1, precioUnitario: 400000 }] };
const cotizacion = () => ({ id: 1, moneda: 'CLP', areaId: null, planes: planesIniciales(base) });
const montar = (props) => render(<PlanesCotizacion cotizacion={cotizacion()} moneda="CLP" onGuardar={vi.fn()} onQuitar={() => {}} onPendiente={() => {}} {...props} />);

describe('PlanesCotizacion', () => {
  beforeEach(() => { servicios.mockResolvedValue({ servicios: [{ id: 7, nombre: 'Revisión', moneda: 'CLP', precioBase: 60000, tipoHonorario: 'fijo', incluye: 'Cálculo' }] }); });

  it('lo ya cotizado queda en el último plan, recomendado', () => {
    const planes = planesIniciales(base).map(planParaGuardar);
    expect(planes.map((p) => [p.recomendado, p.items.length])).toEqual([[false, 0], [false, 0], [true, 1]]);
    expect(planes[2].items[0]).toEqual({ servicioId: null, descripcion: 'Demanda', detalle: null, cantidad: 1, precioUnitario: 400000 });
  });

  it('agrega un servicio al plan y guarda todos juntos', async () => {
    const onGuardar = vi.fn().mockResolvedValue({ success: true });
    montar({ onGuardar });
    expect(screen.getByRole('button', { name: 'Guardar planes' })).toBeDisabled();
    await screen.findByRole('option', { name: /Revisión/ });
    fireEvent.change(screen.getByLabelText('Servicio del catálogo'), { target: { value: '7' } });
    fireEvent.click(screen.getByRole('button', { name: 'Agregar' }));
    fireEvent.blur(screen.getByLabelText('Descripción'));
    fireEvent.click(screen.getByLabelText(/Recomendar este plan/));
    fireEvent.click(screen.getByRole('button', { name: 'Guardar planes' }));
    await waitFor(() => expect(onGuardar).toHaveBeenCalled());
    const [planes] = onGuardar.mock.calls[0];
    expect(planes[0].items).toEqual([{ servicioId: 7, descripcion: 'Revisión', detalle: 'Cálculo', cantidad: 1, precioUnitario: 60000 }]);
    expect(planes.map((p) => p.recomendado)).toEqual([true, false, false]);
  });

  it('una recarga no borra lo que falta guardar', () => {
    const { rerender } = montar();
    fireEvent.change(screen.getByLabelText('Nombre del plan'), { target: { value: 'Básico' } });
    rerender(<PlanesCotizacion cotizacion={cotizacion()} moneda="CLP" onGuardar={vi.fn()} onQuitar={() => {}} onPendiente={() => {}} />);
    expect(screen.getByLabelText('Nombre del plan')).toHaveValue('Básico');
    expect(screen.getByText('Hay cambios sin guardar.')).toBeInTheDocument();
  });
});
