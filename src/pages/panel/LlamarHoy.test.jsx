import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LlamarHoy from './LlamarHoy';
import { cotizaciones } from '../../services/estudio';
import { useSeguimientoStore } from '../../stores/seguimientoStore';
import { motivoSeguimiento, proximoContacto, vencimiento } from '../../domain/seguimiento';

const fila = {
  id: 5, codigo: 'COT-2026-0005', nombreCliente: 'Carla Rojas', emailCliente: 'carla@correo.cl', telefono: '+56 9 8765 4321',
  titulo: 'Divorcio', total: 650000, moneda: 'CLP', abogadoNombre: 'Ana', fechaEnvio: '2026-12-20T12:00:00Z',
  fechaPrimeraVista: '2026-12-21T12:00:00Z', fechaVencimiento: '2027-01-04', diasRestantes: 7,
};

beforeEach(() => {
  vi.restoreAllMocks();
  useSeguimientoStore.setState({ lista: null, error: false });
});
const abrir = () => render(<MemoryRouter><LlamarHoy /></MemoryRouter>);

describe('Llamar hoy', () => {
  it('explica por qué llamar y cuándo vence', () => {
    const ahora = new Date('2026-12-28T12:00:00Z');
    expect(motivoSeguimiento(fila, ahora)).toBe('La vio hace 7 días y no ha respondido');
    expect(motivoSeguimiento({ ...fila, fechaPrimeraVista: null }, ahora)).toBe('Se envió hace 8 días y no la ha abierto');
    expect(motivoSeguimiento({ ...fila, volverEl: '2026-12-28' }, ahora)).toBe('Quedaste en volver a contactar el 28-12-2026');
    expect(vencimiento({ diasRestantes: 0 })).toBe('Vence hoy');
    expect(vencimiento({ diasRestantes: 1 })).toBe('Vence mañana');
    expect(vencimiento({ diasRestantes: -1, fechaVencimiento: '2026-12-27' })).toBe('Venció el 27-12-2026');
    expect(proximoContacto('no_contesto', '2026-12-31')).toBe('2027-01-01');
  });

  it('ofrece llamar y WhatsApp, y al anotar el contacto recarga la lista', async () => {
    vi.spyOn(cotizaciones, 'seguimiento').mockResolvedValueOnce({ dias: 3, cotizaciones: [fila] }).mockResolvedValue({ dias: 3, cotizaciones: [] });
    const registrar = vi.spyOn(cotizaciones, 'registrarContacto').mockResolvedValue({ message: 'Contacto registrado' });
    abrir();
    expect(await screen.findByText('Llamar')).toHaveAttribute('href', 'tel:+56987654321');
    expect(decodeURIComponent(screen.getByText('WhatsApp').href)).toContain('la cotización COT-2026-0005 que te enviamos');
    fireEvent.click(screen.getByText('Anotar contacto'));
    fireEvent.click(screen.getByLabelText('No contestó'));
    fireEvent.click(screen.getByLabelText('Volver a contactar'));
    fireEvent.click(screen.getByText('Guardar'));
    await waitFor(() => expect(registrar).toHaveBeenCalledWith(5, { resultado: 'no_contesto', nota: null, volverEl: null }));
    expect(await screen.findByText('Nadie por llamar hoy')).toBeInTheDocument();
  });

  it('sin teléfono ofrece escribir un correo, y si falla la carga permite reintentar', async () => {
    vi.spyOn(cotizaciones, 'seguimiento').mockRejectedValueOnce(new Error('x')).mockResolvedValue({ dias: 3, cotizaciones: [{ ...fila, telefono: null }] });
    abrir();
    fireEvent.click(await screen.findByText('Reintentar'));
    expect(await screen.findByText('Escribir correo')).toHaveAttribute('href', 'mailto:carla@correo.cl');
    expect(screen.queryByText('Llamar')).toBeNull();
  });
});
