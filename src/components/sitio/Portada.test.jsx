import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { publico } from '../../services/estudio';
import Portada from './Portada';

vi.mock('../../services/estudio', () => ({ publico: { servicios: vi.fn() } }));

const servicio = (id, areaSlug, nombre, precioBase) => ({ id, areaSlug, nombre, precioBase, tipoHonorario: 'fijo', moneda: 'CLP', precioDesde: true });
const abrir = () => render(<MemoryRouter><Portada estudio={{ horasRespuesta: 24 }} /></MemoryRouter>);

describe('Portada', () => {
  it('muestra el precio del catálogo, usa otro del área si falta el destacado y omite áreas sin servicios', async () => {
    publico.servicios.mockResolvedValue({ servicios: [
      servicio(1, 'familia', 'Régimen de visitas', 600000),
      { ...servicio(2, 'familia', 'Divorcio de común acuerdo', 450000), descuento: 10, precioOferta: 405000 },
      servicio(3, 'laboral', 'Otro servicio laboral', 80000),
    ] });
    abrir();
    expect(await screen.findByText('Desde $405.000')).toBeInTheDocument();
    expect(screen.getByText('desde $450.000').tagName).toBe('S');
    expect(screen.getByText('Otro servicio laboral')).toBeInTheDocument();
    expect(screen.queryByText('Régimen de visitas')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Ver lámina/ })).toHaveLength(3);
  });

  it('si la API no responde, queda la primera evaluación', async () => {
    publico.servicios.mockRejectedValue(new Error('sin conexión'));
    abrir();
    expect(await screen.findByText('Sin costo')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Ver lámina/ })).not.toBeInTheDocument();
  });
});
