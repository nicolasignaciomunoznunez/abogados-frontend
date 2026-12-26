import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import CalculadoraFiniquito from './CalculadoraFiniquito';
import CalculadoraPension from './CalculadoraPension';
import { publico } from '../../../services/estudio';

const Destino = () => {
  const { search, state } = useLocation();
  return <p>{search} {state?.descripcion}</p>;
};
const montar = (elemento) => render(
  <MemoryRouter>
    <Routes>
      <Route path="/" element={elemento} />
      <Route path="/cotizar" element={<Destino />} />
    </Routes>
  </MemoryRouter>
);
const escribir = (etiqueta, valor) => fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });

describe('páginas de calculadoras', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('finiquito: calcula sin servidor y lleva el resumen a "Cotiza tu caso"', async () => {
    vi.spyOn(publico, 'indicadores').mockRejectedValue(new Error('sin red'));
    montar(<CalculadoraFiniquito />);
    expect(screen.getByText('Tu resultado aparece aquí')).toBeInTheDocument();
    expect(document.title).toMatch(/Calculadora de finiquito/);

    escribir('Inicio del contrato', '2024-01-01');
    escribir('Último día de trabajo', '2026-06-30');
    escribir('Remuneración mensual bruta', '1.000.000');
    expect(screen.getByLabelText('Remuneración mensual bruta')).toHaveValue('1.000.000');
    expect(screen.getByText('$2.000.000')).toBeInTheDocument(); // 2 años de servicio

    fireEvent.click(screen.getByRole('link', { name: 'Cotizar este caso' }));
    expect(screen.getByText(/area=laboral&origen=calculadora-finiquito/)).toHaveTextContent('01-01-2024 al 30-06-2026');
  });

  it('pensión: usa el ingreso mínimo que entrega la API', async () => {
    vi.spyOn(publico, 'indicadores').mockResolvedValue({ indicadores: {
      uf: { valor: 41678.5, fecha: '2026-12-31' }, utm: { valor: 73239, fecha: '2027-01-01' },
      ingresoMinimo: { general: 600000, reducido: 450000, desde: '2027-01-01' },
    } });
    montar(<CalculadoraPension />);
    expect((await screen.findAllByText('$240.000')).length).toBeGreaterThan(0);
    expect(screen.getByText(/vigente desde el 01-01-2027/)).toBeInTheDocument();
  });
});
