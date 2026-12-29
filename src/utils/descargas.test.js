import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { descargarBlob, error } = vi.hoisted(() => ({ descargarBlob: vi.fn(), error: vi.fn() }));
vi.mock('../services/api', () => ({ descargarBlob, mensajeError: (_, m) => m }));
vi.mock('react-hot-toast', () => ({ default: { error } }));
import { descargarArchivo } from './descargas';

describe('descargarArchivo', () => {
  let enlace;
  beforeEach(() => {
    enlace = { click: vi.fn() };
    vi.stubGlobal('document', { createElement: () => enlace });
    URL.createObjectURL = () => 'blob:local'; // jsdom no lo trae
    vi.useFakeTimers();
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); vi.clearAllMocks(); });

  it('abre el link directo si la API lo entrega, sin perder los parámetros', async () => {
    descargarBlob.mockResolvedValue(new Blob([JSON.stringify({ success: true, url: 'https://bucket/a.pdf?firma=1' })], { type: 'application/json' }));
    await descargarArchivo('/casos/1', 'a.pdf', { t: 'abc' });
    expect(descargarBlob).toHaveBeenCalledWith('/casos/1', { t: 'abc', enlace: 1 });
    expect(enlace.href).toBe('https://bucket/a.pdf?firma=1');
    expect(enlace.click).toHaveBeenCalledOnce();
  });

  it('guarda el archivo si la API lo manda entero', async () => {
    descargarBlob.mockResolvedValue(new Blob(['%PDF'], { type: 'application/pdf' }));
    await descargarArchivo('/casos/1', 'a.pdf');
    expect(enlace.href).toBe('blob:local');
    expect(enlace.download).toBe('a.pdf');
  });

  it('avisa si el archivo ya no está', async () => {
    descargarBlob.mockRejectedValue({ response: { status: 404 } });
    await descargarArchivo('/casos/1', 'a.pdf');
    expect(error).toHaveBeenCalledWith('El archivo ya no está disponible');
    expect(enlace.click).not.toHaveBeenCalled();
  });
});
