import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import ModalTransferencia from './ModalTransferencia';
import AbonoPanel from './AbonoPanel';
import { pagosPendientes } from '../../domain/pagos';
import { hoyEnChile } from '../../domain/casos';

const { registrarTransferencia } = vi.hoisted(() => ({ registrarTransferencia: vi.fn() }));
vi.mock('../../services/estudio', () => ({ cotizaciones: { registrarTransferencia } }));

const cot = { id: 7, codigo: 'COT-2026-0007', nombreCliente: 'Carla Rojas', emailCliente: 'c@pruebas.test', moneda: 'CLP', total: 650000, cuotas: [{ numero: 1, descripcion: 'Al firmar', monto: 250000 }, { numero: 2, monto: 400000 }] };
const montar = (c, pagadas = []) => {
  const onGuardado = vi.fn();
  render(<ModalTransferencia cotizacion={c} pendientes={pagosPendientes(c, pagadas)} onCerrar={() => {}} onGuardado={onGuardado} />);
  return onGuardado;
};

describe('ModalTransferencia', () => {
  beforeEach(() => { registrarTransferencia.mockReset().mockResolvedValue({ message: 'ok' }); });

  it('registra la cuota elegida', async () => {
    const onGuardado = montar(cot);
    fireEvent.change(screen.getByLabelText(/Qué pagó/), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(onGuardado).toHaveBeenCalled());
    expect(registrarTransferencia).toHaveBeenCalledWith(7, { cuotaNumero: 2, fecha: hoyEnChile(), nota: null, avisar: false });
  });

  it('en UF y sin cuotas pide los pesos recibidos por el total', async () => {
    const onGuardado = montar({ ...cot, moneda: 'UF', total: 10.5, cuotas: [] });
    fireEvent.change(screen.getByLabelText(/Monto recibido/), { target: { value: '414750' } });
    fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(onGuardado).toHaveBeenCalled());
    expect(registrarTransferencia.mock.calls[0][1]).toMatchObject({ cuotaNumero: null, monto: 414750, avisar: true });
  });

  it('no ofrece lo ya pagado', () => {
    expect(pagosPendientes(cot, [{ cuotaNumero: 1 }]).map((p) => p.cuotaNumero)).toEqual([2]);
    expect(pagosPendientes({ ...cot, cuotas: [] }, [{ cuotaNumero: null }])).toEqual([]);
  });
});

describe('AbonoPanel', () => {
  const abono = { estado: 'pagado', medio: 'transferencia', descripcion: 'Al firmar', monto: 250000, montoCotizado: 250000, moneda: 'CLP', comprobante: { fecha: '2026-12-29' } };
  const cuotasPagadas = [{ cuotaNumero: 1, medio: 'transferencia', monto: 250000, fecha: '2026-12-29', transferenciaId: 3, registradoPor: 'Ana' }];

  it('sin permisos muestra la transferencia, pero no los botones', () => {
    render(<AbonoPanel abono={abono} cuotasPagadas={cuotasPagadas} />);
    expect(screen.getByText(/La registró Ana/)).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
