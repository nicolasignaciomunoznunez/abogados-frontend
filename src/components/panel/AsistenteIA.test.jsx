import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import RedactorRespuesta from './RedactorRespuesta';
import CotizacionIA from './CotizacionIA';
import { consultas, cotizaciones, plantillas } from '../../services/estudio';

const consulta = { id: 7, codigo: 'CON-2026-0007', email: 'ana@correo.cl', areaId: 1 };
const enviado = { consulta: 'Me despidió [persona]', conversacion: [], indicacionesDelAbogado: '' };

beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(plantillas, 'listar').mockResolvedValue({ plantillas: [], variables: [] });
});

describe('Sugerir respuesta con IA', () => {
  it('sin IA configurada no muestra el botón', async () => {
    render(<RedactorRespuesta consulta={consulta} />);
    await waitFor(() => expect(plantillas.listar).toHaveBeenCalled());
    expect(screen.queryByText('Sugerir con IA')).toBeNull();
  });

  it('rellena el redactor, muestra qué revisar y no envía nada', async () => {
    vi.spyOn(consultas, 'sugerirRespuesta').mockResolvedValue({ asunto: 'Tu caso', cuerpo: 'Hola Ana:', revisar: ['Revisar el plazo'], enviado });
    vi.spyOn(consultas, 'enviarMensaje');
    render(<RedactorRespuesta consulta={consulta} conIA />);
    fireEvent.click(screen.getByText('Sugerir con IA'));
    expect(await screen.findByDisplayValue('Hola Ana:')).toBeInTheDocument();
    expect(screen.getByText('Revisar el plazo')).toBeInTheDocument();
    expect(screen.getByText('Me despidió [persona]')).toBeInTheDocument();
    expect(consultas.enviarMensaje).not.toHaveBeenCalled();
  });
});

describe('Sugerir cotización con IA', () => {
  it('crea el borrador solo al confirmar y con los avisos en notas internas', async () => {
    const items = [
      { servicioId: 1, descripcion: 'Divorcio', cantidad: 1, precioUnitario: 650000 },
      { servicioId: null, descripcion: 'Peritaje', cantidad: 1, precioUnitario: 0 },
    ];
    vi.spyOn(consultas, 'sugerirCotizacion').mockResolvedValue({
      propuesta: { titulo: 'Divorcio', descripcionCaso: 'Pide divorcio', moneda: 'CLP', formaPago: 'contado', porcentajeLitis: null, gastosNoIncluidos: '', items },
      revisar: ['Definir el peritaje'], enviado,
    });
    vi.spyOn(cotizaciones, 'crear').mockResolvedValue({ cotizacion: { id: 3 } });
    render(<MemoryRouter><CotizacionIA consultaId={7} onCerrar={() => {}} /></MemoryRouter>);
    expect(await screen.findByText('Peritaje')).toBeInTheDocument();
    expect(cotizaciones.crear).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Crear borrador'));
    await waitFor(() => expect(cotizaciones.crear).toHaveBeenCalledWith(expect.objectContaining({
      consultaId: 7, items, notasInternas: expect.stringContaining('Definir el peritaje'),
    })));
  });
});
