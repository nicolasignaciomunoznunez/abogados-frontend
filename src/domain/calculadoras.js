// Cálculos de las calculadoras públicas. Reglas revisadas el 26-12-2026 en dt.gob.cl, bcn.cl y sii.cl.
import { aFecha, esHabil, mesesYDias, sumarDias } from './fechas';
import { formatearFecha, formatearMonto } from '../utils/formato';

// Se usan mientras responde la API (GET /publico/indicadores) o si no responde
export const INDICADORES_RESPALDO = {
  uf: { valor: 41439.89, fecha: '2026-11-30' },
  utm: { valor: 72802, fecha: '2026-12-01' },
  ingresoMinimo: { general: 553553, reducido: 412938, desde: '2026-05-01' },
};

// ==================== FINIQUITO ====================

const TOPE_UF = 90;
const TOPE_ANIOS = 11;
const FERIADO_ANUAL = 15;

export const CAUSALES = {
  necesidades: { etiqueta: 'Me despidieron por necesidades de la empresa', articulo: 'art. 161' },
  conducta: { etiqueta: 'Me despidieron por una falta o incumplimiento mío', articulo: 'art. 160' },
  renuncia: { etiqueta: 'Renuncié', articulo: 'art. 159 N° 2' },
  mutuo: { etiqueta: 'Terminamos de común acuerdo', articulo: 'art. 159 N° 1' },
  plazo: { etiqueta: 'Venció mi contrato a plazo fijo', articulo: 'art. 159 N° 4' },
  obra: { etiqueta: 'Terminó la obra o faena', articulo: 'art. 159 N° 5' },
  fuerzaMayor: { etiqueta: 'Caso fortuito o fuerza mayor', articulo: 'art. 159 N° 6' },
};

// Recargo del art. 168 si un tribunal declara que la causal estuvo mal aplicada
const RECARGO = { necesidades: 0.3, conducta: 0.8, plazo: 0.5, obra: 0.5, fuerzaMayor: 0.5 };

const plural = (n, uno, varios) => `${String(n).replace('.', ',')} ${n === 1 ? uno : varios}`;
const dosDecimales = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Años que se pagan: completos, más uno si la fracción supera los 6 meses. 0 si no alcanzó a cumplir un año. */
export const aniosDeServicio = (inicio, termino) => {
  // El último día trabajado también cuenta
  const { meses, dias } = mesesYDias(inicio, sumarDias(termino, 1));
  const completos = Math.floor(meses / 12);
  if (completos < 1) return 0;
  const resto = meses % 12;
  return completos + (resto > 6 || (resto === 6 && dias > 0) ? 1 : 0);
};

/** Días hábiles de feriado proporcional desde la última anualidad (método de la Dirección del Trabajo). */
export const feriadoProporcional = (inicio, termino) => {
  const { meses, dias } = mesesYDias(inicio, termino);
  return (FERIADO_ANUAL / 12) * ((meses % 12) + dias / 30);
};

/** Días corridos a pagar: los hábiles más los sábados, domingos y festivos que caen entremedio. */
export const diasCorridos = (termino, habiles) => {
  let pendientes = habiles;
  let inhabiles = 0;
  let dia = termino;
  while (pendientes > 1e-9) {
    dia = sumarDias(dia, 1);
    if (esHabil(dia)) pendientes -= 1;
    else inhabiles += 1;
  }
  return habiles + inhabiles;
};

/**
 * Calcula el finiquito bruto estimado.
 * `remuneracion`: sueldo, gratificación mensual y promedio de comisiones. `asignaciones`: colación y movilización.
 * Devuelve { error: { campo, mensaje } }, null si faltan datos, o el resultado.
 */
export const calcularFiniquito = (datos, indicadores = INDICADORES_RESPALDO) => {
  const { causal } = datos;
  const inicio = aFecha(datos.inicio);
  const termino = aFecha(datos.termino);
  const remuneracion = Number(datos.remuneracion) || 0;
  const asignaciones = Number(datos.asignaciones) || 0;
  const feriadoPendiente = Math.max(0, Number(datos.feriadoPendiente) || 0);
  const diasSinPagar = Math.max(0, Number(datos.diasSinPagar) || 0);

  if (inicio && termino && termino < inicio) return { error: { campo: 'termino', mensaje: 'Debe ser posterior a la fecha de inicio' } };
  if (feriadoPendiente > 200) return { error: { campo: 'feriadoPendiente', mensaje: 'Máximo 200 días' } };
  if (diasSinPagar > 30) return { error: { campo: 'diasSinPagar', mensaje: 'Máximo 30 días' } };
  if (!CAUSALES[causal] || !inicio || !termino || !remuneracion) return null;

  // Base de las indemnizaciones (art. 172): incluye colación y movilización, con tope de 90 UF
  const tope = TOPE_UF * indicadores.uf.valor;
  const mensual = remuneracion + asignaciones;
  const base = Math.min(mensual, tope);
  const anios = aniosDeServicio(inicio, termino);
  const aniosPagados = Math.min(anios, TOPE_ANIOS);
  const indemnizacionAnios = base * aniosPagados;
  const items = [];
  const avisos = [];

  if (diasSinPagar) {
    items.push({
      clave: 'sueldo', concepto: 'Días trabajados sin pagar',
      detalle: `${plural(diasSinPagar, 'día', 'días')} de sueldo bruto`, monto: (mensual / 30) * diasSinPagar,
    });
  }

  if (causal === 'necesidades') {
    if (!datos.avisoPrevio) {
      items.push({ clave: 'aviso', concepto: 'Indemnización por falta de aviso previo', detalle: 'Un mes, si no te avisaron con 30 días de anticipación', monto: base });
    }
    if (aniosPagados) {
      items.push({
        clave: 'anios', concepto: 'Indemnización por años de servicio',
        detalle: `${plural(aniosPagados, 'año', 'años')} × ${formatearMonto(base)}`, monto: indemnizacionAnios,
      });
    } else avisos.push('La indemnización por años de servicio se paga solo si el contrato duró un año o más.');
  }

  if (causal === 'obra') {
    const { meses, dias } = mesesYDias(inicio, sumarDias(termino, 1));
    if (meses >= 1) {
      const mesesPagados = meses + (dias > 15 ? 1 : 0);
      items.push({
        clave: 'obra', concepto: 'Indemnización por término de obra o faena',
        detalle: `2,5 días de remuneración × ${plural(mesesPagados, 'mes', 'meses')}`, monto: (base / 30) * 2.5 * mesesPagados,
      });
    } else avisos.push('La indemnización por obra o faena se paga solo si el contrato duró un mes o más.');
    if (inicio < aFecha('2022-01-01')) avisos.push('Tu contrato es anterior a 2022: por esos años la ley fijaba menos días por mes, así que el monto por obra o faena puede ser menor.');
  }

  const descuentoAfc = ['necesidades', 'obra'].includes(causal) ? Number(datos.aporteAfc) || 0 : 0;
  const compensable = items.filter((i) => ['anios', 'obra'].includes(i.clave)).reduce((s, i) => s + i.monto, 0);
  if (descuentoAfc && compensable) {
    items.push({
      clave: 'afc', concepto: 'Descuento por seguro de cesantía',
      detalle: 'Aporte del empleador a tu cuenta individual', monto: -Math.min(descuentoAfc, compensable),
    });
  }

  // Vacaciones: se pagan siempre, sin tope de 90 UF y sin colación ni movilización
  const habiles = feriadoPendiente + feriadoProporcional(inicio, termino);
  if (habiles > 0) {
    const corridos = diasCorridos(termino, habiles);
    items.push({
      clave: 'feriado', concepto: 'Vacaciones pendientes y proporcionales',
      detalle: `${plural(dosDecimales(habiles), 'día hábil', 'días hábiles')}, que equivalen a ${plural(dosDecimales(corridos), 'día corrido', 'días corridos')}`,
      monto: (remuneracion / 30) * corridos,
    });
  }

  if (mensual > tope) avisos.push(`Tu remuneración supera el tope de 90 UF (${formatearMonto(tope)}). Las indemnizaciones se calculan sobre ese tope.`);
  if (causal === 'necesidades' && anios > TOPE_ANIOS) avisos.push(`Por el tiempo trabajado serían ${anios} años, pero la ley paga hasta ${TOPE_ANIOS}, salvo que tu contrato o convenio diga algo mejor.`);
  if (inicio < aFecha('1981-08-14')) avisos.push('Los contratos anteriores al 14 de agosto de 1981 tienen reglas especiales. Conviene que un abogado revise tu caso.');
  if (causal === 'mutuo') avisos.push('En un mutuo acuerdo puedes negociar una indemnización. Aquí va solo lo que la ley obliga a pagar.');

  for (const i of items) i.monto = Math.round(i.monto);
  const total = items.reduce((s, i) => s + i.monto, 0);

  // Cuánto más podría corresponder si un tribunal declara el despido injustificado
  let reclamo = null;
  if (RECARGO[causal]) {
    const recargo = indemnizacionAnios * RECARGO[causal];
    const yaPagado = causal === 'obra' ? compensable : 0;
    const extra = causal === 'necesidades' ? recargo : base + indemnizacionAnios + recargo - yaPagado;
    if (extra > 0) reclamo = { extra: Math.round(extra), recargo: indemnizacionAnios ? RECARGO[causal] * 100 : null };
  }

  return { items, total, avisos, reclamo, anios, base: Math.round(base) };
};

// Texto que llega al formulario "Cotiza tu caso" (la persona lo puede editar)
export const resumenFiniquito = (datos, r) => [
  'Usé la calculadora de finiquito de la web.',
  `Término: ${CAUSALES[datos.causal].etiqueta} (${CAUSALES[datos.causal].articulo}).`,
  `Trabajé del ${formatearFecha(datos.inicio)} al ${formatearFecha(datos.termino)}.`,
  `Remuneración mensual: ${formatearMonto((Number(datos.remuneracion) || 0) + (Number(datos.asignaciones) || 0))}.`,
  `Finiquito estimado: ${formatearMonto(r.total)}.`,
  '', 'Quiero que revisen mi caso: ',
].join('\n');

// ==================== PENSIÓN DE ALIMENTOS ====================

/**
 * Mínimo legal, máximo y monto de referencia mensual para los hijos por los que se pide la pensión.
 * Devuelve { error }, null si faltan datos, o el resultado.
 */
export const calcularPension = (datos, indicadores = INDICADORES_RESPALDO) => {
  const hijos = Number(datos.hijos) || 0;
  const otrosHijos = Number(datos.otrosHijos) || 0;
  const ingresos = Number(datos.ingresos) || 0;
  const gastos = Number(datos.gastos) || 0;
  const ingresosCuidador = Number(datos.ingresosCuidador) || 0;
  if (hijos > 15) return { error: { campo: 'hijos', mensaje: 'Máximo 15' } };
  if (otrosHijos > 15) return { error: { campo: 'otrosHijos', mensaje: 'Máximo 15' } };
  if (hijos < 1) return null;

  const { general, reducido } = indicadores.ingresoMinimo;
  const ingresoMinimo = datos.edad === 'reducido' ? reducido : general;
  // Ley 14.908, art. 3: 40% del ingreso mínimo por un hijo, o 30% por cada uno si son dos o más
  const porcentajeMinimo = hijos === 1 ? 40 : 30 * hijos;
  const minimo = Math.round((ingresoMinimo * porcentajeMinimo) / 100);

  // Art. 7: hasta 50% de sus rentas, repartido entre todos sus hijos
  const maximoTotal = ingresos ? Math.round(ingresos / 2) : null;
  const maximo = ingresos ? Math.round((ingresos / 2) * (hijos / (hijos + otrosHijos))) : null;

  // Referencia: los gastos se reparten según lo que gana cada uno, dentro del mínimo y el máximo
  let referencia = null;
  if (ingresos && gastos) {
    const parte = gastos * (ingresos / (ingresos + ingresosCuidador));
    referencia = Math.round(Math.min(Math.max(parte, minimo), Math.max(maximo, 0)));
  }

  const avisos = [];
  if (maximo !== null && minimo > maximo) {
    avisos.push('El mínimo legal supera el límite del 50% de sus ingresos. En ese caso el juez puede rebajar el monto si se demuestra que no hay medios para pagarlo.');
  }
  return { minimo, porcentajeMinimo, maximo, maximoTotal, referencia, minimoUtm: dosDecimales(minimo / indicadores.utm.valor), avisos };
};

export const resumenPension = (datos, r) => [
  'Usé la calculadora de pensión de alimentos de la web.',
  `Hijos por los que se pide la pensión: ${datos.hijos}.`,
  Number(datos.ingresos) ? `Ingresos mensuales de quien debe pagar: ${formatearMonto(datos.ingresos)}.` : null,
  Number(datos.gastos) ? `Gastos mensuales de los hijos: ${formatearMonto(datos.gastos)}.` : null,
  `Mínimo legal estimado: ${formatearMonto(r.minimo)}${r.referencia !== null ? `. Monto de referencia: ${formatearMonto(r.referencia)}` : ''}.`,
  '', 'Quiero que revisen mi caso: ',
].filter((l) => l !== null).join('\n');
