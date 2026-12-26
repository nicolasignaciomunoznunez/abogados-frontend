import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import AbonoCliente from './AbonoCliente';

const { pagarAbono } = vi.hoisted(() => ({ pagarAbono: vi.fn() }));
vi.mock('../../services/estudio', () => ({ publico: { pagarAbono } }));

const pendiente = { descripcion: 'Al firmar', montoCotizado: 250000, moneda: 'CLP', monto: 250000, estado: 'pendiente', disponible: true, esPrueba: true };
const montar = (abono, extra = {}) => render(<AbonoCliente codigo="COT-2026-0001" t="abc" abono={abono} {...extra} />);

describe('AbonoCliente', () => {
  beforeEach(() => { pagarAbono.mockReset(); document.querySelectorAll('form').forEach((f) => f.remove()); });

  it('envía el token a Webpay por POST', async () => {
    const enviar = vi.spyOn(HTMLFormElement.prototype, 'submit').mockImplementation(() => {});
    pagarAbono.mockResolvedValue({ url: 'https://webpay.test/init', token: 'tok' });
    montar(pendiente);
    expect(screen.getByText(/Modo de prueba/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Pagar con Webpay' }));
    await waitFor(() => expect(enviar).toHaveBeenCalled());
    const form = document.querySelector('form');
    expect(form.method).toBe('post');
    expect(form.action).toBe('https://webpay.test/init');
    expect(form.elements.token_ws.value).toBe('tok');
    enviar.mockRestore();
  });

  it('explica un rechazo y deja reintentar', () => {
    montar(pendiente, { resultado: 'rechazado' });
    expect(screen.getByRole('alert')).toHaveTextContent('no se hizo ningún cobro');
    expect(screen.getByRole('button', { name: 'Pagar con Webpay' })).toBeEnabled();
  });

  it('sin valor UF del día no ofrece pagar en línea', () => {
    montar({ ...pendiente, moneda: 'UF', montoCotizado: 10, monto: null, disponible: false });
    expect(screen.getByText('UF 10,00')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('pagado muestra el comprobante y no el botón', () => {
    montar({ ...pendiente, estado: 'pagado', disponible: false, comprobante: { ordenCompra: 'COT-1', codigoAutorizacion: '1213', tarjeta: '6623', tipoPago: 'VN', cuotasTarjeta: 0, pagadoAt: '2026-12-26T18:00:00Z' } });
    expect(screen.getByText('1213')).toBeInTheDocument();
    expect(screen.getByText('Crédito terminada en 6623')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
