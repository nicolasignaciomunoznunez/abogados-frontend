import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import DiagnosticoDespido from './DiagnosticoDespido';
import InvitacionDiagnostico from '../../components/sitio/InvitacionDiagnostico';
import { publico } from '../../services/estudio';
import { useEstudioStore } from '../../stores/estudioStore';
import { cuantoFalta, fechaEnPalabras } from '../../domain/plazos';

const PREGUNTAS = [
  { id: 'causal', tipo: 'opcion', texto: '¿Cómo terminó?', opciones: [{ valor: 'conducta', etiqueta: 'Por una falta' }] },
  { id: 'fechaTermino', tipo: 'fecha', texto: '¿Último día?' },
  { id: 'situaciones', tipo: 'varias', opcional: true, texto: '¿Algo más?', opciones: [{ valor: 'embarazo', etiqueta: 'Embarazo' }] },
];
const RESULTADO = {
  situacion: 'reclamable', titulo: 'Tu caso se puede reclamar', orientacion: ['Texto de orientación.'], urgencia: 'alta',
  plazos: [{ clave: 'demanda', principal: true, titulo: 'Demandar por el despido', fecha: '2027-03-11', dias: 9, detalle: '60 días hábiles.' }],
  monto: { maximo: 5000000, items: [{ concepto: 'Mes de aviso', monto: 5000000 }] },
  documentos: ['Carta de despido'],
  precios: [{ clave: 'demanda', recomendado: true, estimado: 1000000, servicio: { id: 7, nombre: 'Demanda laboral', tipoHonorario: 'cuota_litis', porcentajeLitis: 20, moneda: 'CLP', precioBase: null } }],
  rango: null,
};
const Destino = () => {
  const { search, state } = useLocation();
  return <><p>{search}</p><pre>{JSON.stringify(state)}</pre></>;
};
const montar = () => render(
  <MemoryRouter initialEntries={['/diagnostico/despido']}>
    <Routes>
      <Route path="/diagnostico/despido" element={<DiagnosticoDespido />} />
      <Route path="/cotizar" element={<Destino />} />
    </Routes>
  </MemoryRouter>
);
const siguiente = () => fireEvent.click(screen.getByRole('button', { name: /Siguiente|Ver mi resultado/ }));

describe('diagnóstico de despido', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    vi.spyOn(publico, 'preguntasDiagnostico').mockResolvedValue({ preguntas: PREGUNTAS, publicado: true });
  });

  it('pregunta una a una, muestra plazo y precio, y lleva las respuestas a cotizar', async () => {
    const enviar = vi.spyOn(publico, 'diagnosticar').mockResolvedValue({ resultado: RESULTADO });
    montar();
    await screen.findByText('Pregunta 1 de 3');
    siguiente();
    expect(screen.getByRole('alert')).toHaveTextContent('Elige una opción');
    fireEvent.click(screen.getByLabelText('Por una falta'));
    siguiente();
    fireEvent.change(screen.getByLabelText('¿Último día?'), { target: { value: '2026-12-30' } });
    siguiente();
    fireEvent.click(screen.getByLabelText('Embarazo'));
    siguiente();

    expect(await screen.findByText('11 de marzo de 2027')).toBeInTheDocument();
    const respuestas = { causal: 'conducta', fechaTermino: '2026-12-30', situaciones: ['embarazo'] };
    expect(enviar).toHaveBeenCalledWith('despido', respuestas);
    expect(screen.getByText('20% de lo obtenido')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Enviar mi caso' }));
    expect(screen.getByText(/servicio=7/)).toBeInTheDocument();
    const state = JSON.parse(document.querySelector('pre').textContent);
    expect(state.diagnostico).toEqual({ tipo: 'despido', respuestas });
    expect(state.descripcion).toContain('30-12-2026');
    expect(state.descripcion).not.toContain('Embarazo'); // dato sensible: va solo en el diagnóstico
  });

  it('si la API rechaza una respuesta, vuelve a esa pregunta', async () => {
    vi.spyOn(publico, 'diagnosticar').mockRejectedValue({ response: { data: { campo: 'fechaTermino', message: 'Revisa el año' } } });
    montar();
    fireEvent.click(await screen.findByLabelText('Por una falta'));
    siguiente();
    fireEvent.change(screen.getByLabelText('¿Último día?'), { target: { value: '2001-12-30' } });
    siguiente();
    siguiente();
    expect(await screen.findByText('Revisa el año')).toBeInTheDocument();
    expect(screen.getByText('Pregunta 2 de 3')).toBeInTheDocument();
  });

  it('la web lo ofrece solo si está publicado', () => {
    const { estudio } = useEstudioStore.getState();
    const { container, rerender } = render(<MemoryRouter><InvitacionDiagnostico /></MemoryRouter>);
    expect(container).toBeEmptyDOMElement();
    useEstudioStore.setState({ estudio: { ...estudio, diagnosticos: ['despido'] } });
    rerender(<MemoryRouter><InvitacionDiagnostico /></MemoryRouter>);
    expect(screen.getByRole('link', { name: 'Revisar mi despido' })).toBeInTheDocument();
    useEstudioStore.setState({ estudio });
  });

  it('dice cuánto falta para un plazo', () => {
    expect([-3, -1, 0, 1, 9].map(cuantoFalta)).toEqual(['venció hace 3 días', 'venció ayer', 'vence hoy', 'vence mañana', 'vence en 9 días']);
    expect(fechaEnPalabras('2027-03-01')).toBe('1 de marzo de 2027');
  });
});
