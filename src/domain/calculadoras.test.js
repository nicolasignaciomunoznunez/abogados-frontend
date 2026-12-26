import { describe, expect, it } from 'vitest';
import { aFecha, aTexto, feriadosDe, mesesYDias, sumarMeses } from './fechas';
import {
  aniosDeServicio, calcularFiniquito, calcularPension, diasCorridos, feriadoProporcional, resumenFiniquito, resumenPension,
} from './calculadoras';

const f = aFecha;
const monto = (r, clave) => r.items.find((i) => i.clave === clave)?.monto;
const base = { causal: 'necesidades', inicio: '2020-03-02', termino: '2026-12-15', remuneracion: '1000000' };

describe('fechas', () => {
  it('calcula los 17 feriados de 2027', () => {
    expect([...feriadosDe(2027)].sort()).toEqual([
      '2027-01-01', '2027-03-26', '2027-03-27', '2027-05-01', '2027-05-21', '2027-06-21', '2027-06-28', '2027-07-16', '2027-08-15',
      '2027-09-17', '2027-09-18', '2027-09-19', '2027-10-11', '2027-10-31', '2027-11-01', '2027-12-08', '2027-12-25',
    ]);
  });

  it('cuenta meses y días, también a fin de mes, y rechaza fechas imposibles', () => {
    expect(aTexto(sumarMeses(f('2026-01-31'), 1))).toBe('2026-02-28');
    expect(mesesYDias(f('2021-03-15'), f('2021-11-17'))).toEqual({ meses: 8, dias: 2 });
    expect(f('2026-02-30')).toBeNull();
  });
});

describe('finiquito', () => {
  it('años de servicio: exige uno completo y la fracción cuenta solo si supera los 6 meses', () => {
    expect(aniosDeServicio(f('2026-01-01'), f('2026-12-30'))).toBe(0);
    expect(aniosDeServicio(f('2026-01-01'), f('2026-12-31'))).toBe(1);
    expect(aniosDeServicio(f('2024-01-01'), f('2026-06-30'))).toBe(2);
    expect(aniosDeServicio(f('2024-01-01'), f('2026-07-01'))).toBe(3);
  });

  it('feriado proporcional: mismo ejemplo de la Dirección del Trabajo (10,08 hábiles, 14,08 corridos)', () => {
    const habiles = feriadoProporcional(f('2021-03-15'), f('2021-11-17'));
    expect(habiles).toBeCloseTo(10.08, 2);
    expect(diasCorridos(f('2021-11-17'), habiles)).toBeCloseTo(14.08, 2);
  });

  it('necesidades de la empresa: aviso, años y vacaciones; con aviso previo no se paga el mes', () => {
    const r = calcularFiniquito({ ...base, asignaciones: '100000' });
    expect(monto(r, 'aviso')).toBe(1100000);
    expect(monto(r, 'anios')).toBe(7700000); // 6 años y 9 meses
    expect(monto(r, 'feriado')).toBeGreaterThan(0);
    expect(r.total).toBe(r.items.reduce((s, i) => s + i.monto, 0));
    expect(r.reclamo).toEqual({ extra: 2310000, recargo: 30 });
    expect(monto(calcularFiniquito({ ...base, avisoPrevio: true }), 'aviso')).toBeUndefined();
  });

  it('aplica los topes de 90 UF y 11 años solo a las indemnizaciones', () => {
    const r = calcularFiniquito({ ...base, inicio: '2005-12-15', remuneracion: '6000000', feriadoPendiente: '1' });
    expect(monto(r, 'aviso')).toBe(3729590);
    expect(monto(r, 'anios')).toBe(Math.round(90 * 41439.89 * 11));
    expect(monto(r, 'feriado')).toBe(200000); // un día sin tope
    expect(r.avisos).toHaveLength(2);
  });

  it('en renuncia o falta grave paga solo vacaciones y días trabajados', () => {
    const renuncia = calcularFiniquito({ ...base, causal: 'renuncia', diasSinPagar: '15', aporteAfc: '500000' });
    expect(renuncia.items.map((i) => i.clave)).toEqual(['sueldo', 'feriado']);
    expect(monto(renuncia, 'sueldo')).toBe(500000);
    expect(renuncia.reclamo).toBeNull();

    // Injustificado: aviso + 7 años + 80%
    expect(calcularFiniquito({ ...base, causal: 'conducta' }).reclamo).toEqual({ extra: 13600000, recargo: 80 });
  });

  it('obra o faena: 2,5 días por mes y por fracción de más de 15 días', () => {
    const obra = { ...base, causal: 'obra', inicio: '2026-01-01', remuneracion: '1200000' };
    expect(monto(calcularFiniquito({ ...obra, termino: '2026-04-15' }), 'obra')).toBe(300000);
    expect(monto(calcularFiniquito({ ...obra, termino: '2026-04-16' }), 'obra')).toBe(400000);
    expect(monto(calcularFiniquito({ ...obra, termino: '2026-01-20' }), 'obra')).toBeUndefined();
  });

  it('el descuento del seguro de cesantía no supera la indemnización', () => {
    expect(monto(calcularFiniquito({ ...base, aporteAfc: '300000' }), 'afc')).toBe(-300000);
    expect(monto(calcularFiniquito({ ...base, aporteAfc: '99000000' }), 'afc')).toBe(-7000000);
  });

  it('sin datos no calcula, y avisa si las fechas están al revés', () => {
    expect(calcularFiniquito({ ...base, remuneracion: '' })).toBeNull();
    expect(calcularFiniquito({ ...base, termino: '2019-01-01' }).error.campo).toBe('termino');
  });

  it('arma el resumen para el formulario', () => {
    expect(resumenFiniquito(base, calcularFiniquito(base))).toMatch(/necesidades de la empresa \(art\. 161\)[\s\S]*02-03-2020 al 15-12-2026/);
  });
});

describe('pensión de alimentos', () => {
  it('mínimo legal: 40% por un hijo y 30% por cada uno desde dos, según la edad de quien paga', () => {
    expect(calcularPension({ hijos: '1' }).minimo).toBe(221421);
    expect(calcularPension({ hijos: '3' }).minimo).toBe(498198);
    expect(calcularPension({ hijos: '1', edad: 'reducido' }).minimo).toBe(165175);
    expect(calcularPension({ hijos: '1' }).minimoUtm).toBe(3.04);
    expect(calcularPension({ hijos: '' })).toBeNull();
  });

  it('reparte los gastos según los ingresos, entre el mínimo y el 50%', () => {
    const caso = { hijos: '1', ingresos: '1200000', ingresosCuidador: '600000' };
    expect(calcularPension({ ...caso, gastos: '600000' }).referencia).toBe(400000);
    expect(calcularPension({ ...caso, gastos: '90000' }).referencia).toBe(221421);
    expect(calcularPension({ ...caso, gastos: '3000000' }).referencia).toBe(600000);
    expect(calcularPension({ ...caso, otrosHijos: '2' })).toMatchObject({ maximo: 200000, maximoTotal: 600000 });
  });

  it('avisa si el mínimo supera el 50% de los ingresos', () => {
    const r = calcularPension({ hijos: '2', ingresos: '500000', gastos: '400000' });
    expect(r.referencia).toBe(250000);
    expect(r.avisos).toHaveLength(1);
    expect(resumenPension({ hijos: '2', ingresos: '500000' }, r)).toMatch(/Hijos por los que se pide la pensión: 2/);
  });
});
