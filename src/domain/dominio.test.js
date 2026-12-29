import { describe, expect, it } from 'vitest';
import { calcularTotales, incluyeParaCotizar, precioNormal, precioServicio, redondear, repartirCuotas, sumaCuotas } from './cotizaciones';
import { avanzarBandeja, validarPasoConsulta } from './consultas';
import { normalizarRut, formatearRut } from './rut';
import { duracion, formatearFecha, formatearMonto } from '../utils/formato';

describe('cotizaciones', () => {
  it('calcula subtotal y total como el backend (CLP sin decimales)', () => {
    const items = [{ cantidad: 1, precioUnitario: 650000 }, { cantidad: 2.5, precioUnitario: 80001 }];
    expect(calcularTotales(items, 50000, 'CLP')).toEqual({ subtotal: 850003, total: 800003 });
  });

  it('el total nunca queda negativo y UF usa 2 decimales', () => {
    expect(calcularTotales([{ cantidad: 1, precioUnitario: 10.555 }], 20, 'UF')).toEqual({ subtotal: 10.56, total: 0 });
    expect(redondear(1.005, 'UF')).toBe(1.01);
  });

  it('reparte cuotas que suman exactamente el total', () => {
    const cuotas = repartirCuotas(1000000, 3, 'CLP');
    expect(cuotas.map((q) => q.monto)).toEqual([333333, 333333, 333334]);
    expect(sumaCuotas(cuotas)).toBe(1000000);
    expect(sumaCuotas(repartirCuotas(25.5, 4, 'UF'))).toBeCloseTo(25.5, 2);
    expect(repartirCuotas(100, 99, 'CLP')).toHaveLength(24);
  });

  it('muestra el precio del servicio según el tipo de honorario', () => {
    expect(precioServicio({ tipoHonorario: 'fijo', precioBase: 650000, moneda: 'CLP', precioDesde: true }, formatearMonto)).toBe('Desde $650.000');
    expect(precioServicio({ tipoHonorario: 'por_hora', precioBase: 3, moneda: 'UF' }, formatearMonto)).toBe('UF 3,00 por hora');
    expect(precioServicio({ tipoHonorario: 'cuota_litis', porcentajeLitis: 20 }, formatearMonto)).toBe('20% de lo obtenido');
    expect(precioServicio({ tipoHonorario: 'fijo', precioBase: null }, formatearMonto)).toBe('A cotizar');
  });

  it('con descuento muestra el precio rebajado y guarda el normal', () => {
    const s = { tipoHonorario: 'fijo', precioBase: 450000, precioOferta: 405000, descuento: 10, moneda: 'CLP', precioDesde: true, incluye: 'Demanda' };
    expect(precioServicio(s, formatearMonto)).toBe('Desde $405.000');
    expect(precioNormal(s, formatearMonto)).toBe('Desde $450.000');
    expect(incluyeParaCotizar(s)).toBe('Demanda\nCon 10% de descuento sobre los honorarios.');
    expect(precioNormal({ ...s, precioOferta: null }, formatearMonto)).toBeNull();
  });
});

describe('formulario "Cotiza tu caso"', () => {
  it('pide descripción suficiente', () => {
    expect(validarPasoConsulta('caso', { descripcion: 'corto' }).descripcion).toMatch(/mínimo/);
    expect(validarPasoConsulta('caso', { descripcion: 'Me despidieron sin aviso previo' })).toEqual({});
  });

  it('valida email, RUT y consentimiento', () => {
    const e = validarPasoConsulta('datos', { nombre: 'Ana', email: 'malo', rut: '11111111-2', consentimientoDatos: false });
    expect(Object.keys(e).sort()).toEqual(['consentimientoDatos', 'email', 'rut']);
    expect(validarPasoConsulta('datos', { nombre: 'Ana', email: 'ana@correo.cl', rut: '11.111.111-1', consentimientoDatos: true })).toEqual({});
  });
});

describe('bandeja sin cambios', () => {
  it('avanza la espera y el semáforo solo de las sin responder', () => {
    const datos = { horasRespuesta: 2, consultas: [
      { id: 1, minutosEspera: 58, semaforo: 'verde', primeraRespuestaAt: null },
      { id: 2, minutosEspera: 119, semaforo: 'amarillo', primeraRespuestaAt: null },
      { id: 3, minutosEspera: 10, semaforo: 'respondida', primeraRespuestaAt: '2026-12-01' },
    ] };
    const r = avanzarBandeja(datos, 2);
    expect(r.consultas.map((c) => [c.minutosEspera, c.semaforo])).toEqual([[60, 'amarillo'], [121, 'rojo'], [10, 'respondida']]);
    expect(datos.consultas[0].minutosEspera).toBe(58);
  });
});

describe('formatos', () => {
  it('RUT', () => {
    expect(normalizarRut('11.111.111-1')).toBe('11111111-1');
    expect(normalizarRut('12345678-9')).toBeNull();
    expect(formatearRut('111111111')).toBe('11.111.111-1');
  });

  it('montos, fechas y duraciones', () => {
    expect(formatearMonto(1234567, 'CLP')).toBe('$1.234.567');
    expect(formatearMonto(12.5, 'UF')).toBe('UF 12,50');
    expect(formatearFecha('2026-12-31')).toBe('31-12-2026');
    expect(duracion(45)).toBe('45 min');
    expect(duracion(75)).toBe('1 h 15 min');
    expect(duracion(60 * 26)).toBe('1 día 2 h');
  });
});
