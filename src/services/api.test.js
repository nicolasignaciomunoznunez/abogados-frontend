import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AxiosError } from 'axios';
import { api } from './api';

const original = api.defaults.adapter;
const falla = (config, status) => Promise.reject(new AxiosError('falla', status ? 'ERR_BAD_RESPONSE' : 'ERR_NETWORK', config, null, status ? { status, data: {} } : undefined));

describe('servidor despertando', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => { vi.useRealTimers(); api.defaults.adapter = original; });

  it('reintenta las lecturas hasta que responde', async () => {
    let n = 0;
    api.defaults.adapter = (config) => {
      n += 1;
      if (n === 1) return falla(config);
      if (n === 2) return falla(config, 503);
      return Promise.resolve({ data: { ok: true }, status: 200, headers: {}, config });
    };
    const r = api.get('/publico/estudio');
    await vi.runAllTimersAsync();
    expect((await r).data).toEqual({ ok: true });
    expect(n).toBe(3);
  });

  it('no repite un envío ni una lectura con error del usuario', async () => {
    const adaptador = vi.fn((config) => falla(config, config.method === 'get' ? 404 : 503));
    api.defaults.adapter = adaptador;
    await expect(api.post('/publico/consultas', {})).rejects.toThrow();
    await expect(api.get('/publico/consultas/x')).rejects.toThrow();
    expect(adaptador).toHaveBeenCalledTimes(2);
  });
});
