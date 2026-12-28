// Estados y cálculos de cotizaciones (espejo del backend, para el total en vivo)

export const ESTADOS_COTIZACION = {
  borrador: { etiqueta: 'Borrador', clase: 'bg-secondary-100 text-secondary-700' },
  enviada: { etiqueta: 'Enviada', clase: 'bg-primary-100 text-primary-800' },
  vista: { etiqueta: 'Vista', clase: 'bg-acento-100 text-acento-800' },
  aprobada: { etiqueta: 'Aprobada', clase: 'bg-success-100 text-success-800' },
  rechazada: { etiqueta: 'Rechazada', clase: 'bg-error-100 text-error-700' },
  vencida: { etiqueta: 'Vencida', clase: 'bg-warning-100 text-warning-800' },
  anulada: { etiqueta: 'Anulada', clase: 'bg-secondary-200 text-secondary-500' },
};

export const FORMAS_PAGO = {
  contado: 'Contado',
  cuotas: 'En cuotas',
  cuota_litis: 'Cuota litis (% de lo obtenido)',
  mixto: 'Mixto (fijo + cuota litis)',
};

export const TIPOS_HONORARIO = {
  fijo: 'Monto fijo',
  por_hora: 'Por hora',
  cuota_litis: 'Cuota litis',
  mixto: 'Mixto',
};

export const EVENTOS = {
  creada: 'Creada', editada: 'Editada', enviada: 'Enviada', reenviada: 'Reenviada', vista: 'Vista por el cliente',
  aprobada: 'Aprobada', rechazada: 'Rechazada', vencida: 'Vencida', anulada: 'Anulada',
  pdf_descargado: 'PDF descargado por el cliente', recordatorio: 'Recordatorio automático',
  seguimiento: 'Correo de seguimiento', contacto: 'Contacto con el cliente',
};

export const ESTADOS_ABIERTOS = ['enviada', 'vista'];
export const ESTADOS_FINALES = ['aprobada', 'anulada'];
export const ESTADOS_CON_NUEVA_VERSION = ['enviada', 'vista', 'rechazada', 'vencida'];

export const redondear = (valor, moneda) => {
  const f = moneda === 'UF' ? 100 : 1;
  return Math.round((Number(valor) + Number.EPSILON) * f) / f;
};

// Totales como los calcula el backend: subtotal de ítems, descuento, total (mínimo 0)
export const calcularTotales = (items, descuento, moneda) => {
  const subtotal = redondear(items.reduce((s, i) => s + redondear((Number(i.cantidad) || 0) * (Number(i.precioUnitario) || 0), moneda), 0), moneda);
  const total = Math.max(0, redondear(subtotal - (Number(descuento) || 0), moneda));
  return { subtotal, total };
};

// Precio de una cotización o de un plan: "$650.000", "20% de lo que se obtenga" o la suma de ambos
export const precioHonorarios = (c, formatear, moneda = c.moneda) => {
  const litis = ['cuota_litis', 'mixto'].includes(c.formaPago) && Number(c.porcentajeLitis) > 0
    ? `${Number(c.porcentajeLitis).toLocaleString('es-CL')}% de lo que se obtenga` : null;
  if (litis && !(Number(c.total) > 0)) return litis;
  return `${formatear(c.total, moneda)}${litis ? ` + ${litis}` : ''}`;
};

// ---------- Planes ----------

export const MAX_PLANES = 3;

// El plan que se muestra primero: el elegido, el recomendado o el primero
export const planPrincipal = (planes = []) => planes.find((p) => p.elegido) || planes.find((p) => p.recomendado) || planes[0] || null;

// La cotización vista como si solo tuviera ese plan
export const conPlan = (c, plan) => (plan ? {
  ...c, formaPago: plan.formaPago, porcentajeLitis: plan.porcentajeLitis, subtotal: plan.subtotal, descuento: plan.descuento,
  retencion: plan.retencion, total: plan.total, items: plan.items, cuotas: plan.cuotas, abono: plan.abono,
} : c);

// Para los listados: "Plan Negociación", "3 planes" o null si tiene un solo precio
export const textoPlanes = (c) => (c.planElegido ? `Plan ${c.planElegido}` : c.numeroPlanes ? `${c.numeroPlanes} planes` : null);

export const cuotasAFormulario = (cuotas) => cuotas.map((q) => ({ descripcion: q.descripcion || '', monto: q.monto, fechaEstimada: q.fechaEstimada || '' }));

export const planVacio = (nombre, descripcion = '') => ({
  nombre, descripcion, recomendado: false, formaPago: 'contado', porcentajeLitis: '', descuento: 0, items: [], cuotas: [],
});

export const planAFormulario = (p) => ({
  nombre: p.nombre, descripcion: p.descripcion || '', recomendado: Boolean(p.recomendado), formaPago: p.formaPago,
  porcentajeLitis: p.porcentajeLitis ?? '', descuento: p.descuento, items: p.items.map((i) => ({ ...i })), cuotas: cuotasAFormulario(p.cuotas),
});

export const planParaGuardar = (p) => ({
  ...p,
  porcentajeLitis: p.porcentajeLitis === '' ? null : Number(p.porcentajeLitis),
  descuento: Number(p.descuento) || 0,
  items: p.items.map((i) => ({
    servicioId: i.servicioId ?? null, descripcion: i.descripcion, detalle: i.detalle || null, cantidad: Number(i.cantidad), precioUnitario: Number(i.precioUnitario) || 0,
  })),
  cuotas: ['cuotas', 'mixto'].includes(p.formaPago)
    ? p.cuotas.map((q) => ({ descripcion: q.descripcion, monto: Number(q.monto), fechaEstimada: q.fechaEstimada || null })) : [],
});

// Al pasar de un precio a planes, lo ya cotizado queda en el último y como recomendado: el total no cambia
export const planesIniciales = (c) => [
  planVacio('Asesoría', 'Si quieres orientación y hacer los trámites por tu cuenta.'),
  planVacio('Negociación', 'Si prefieres buscar un acuerdo sin ir a juicio.'),
  { ...planAFormulario({ ...c, nombre: 'Juicio completo', descripcion: 'Si quieres que te representemos hasta el final.' }), recomendado: true },
];

export const sumaCuotas = (cuotas) => cuotas.reduce((s, q) => s + (Number(q.monto) || 0), 0);

// Lo que se cobra hoy: el backend manda precioOferta (con el descuento aplicado) o null
export const precioVigente = (s) => s.precioOferta ?? s.precioBase;
export const tieneOferta = (s) => s.precioOferta !== null && s.precioOferta !== undefined;

// Precio sin el descuento, para mostrarlo tachado; null si no hay descuento
export const precioNormal = (s, formatear) => (tieneOferta(s) ? precioServicio({ ...s, precioOferta: null }, formatear) : null);

// "Incluye" que se copia a la cotización: deja escrito el descuento
export const incluyeParaCotizar = (s) => [s.incluye, tieneOferta(s) && `Con ${s.descuento}% de descuento sobre los honorarios.`].filter(Boolean).join('\n');

export const CONDICION_DESCUENTO = 'Descuento sobre los honorarios, no incluye gastos externos. Vale para las cotizaciones pedidas mientras esté publicado en esta página.';

// Texto del precio de un servicio del catálogo: "Desde $650.000", "20% de lo obtenido", "$80.000 por hora"
export const precioServicio = (s, formatear) => {
  if (s.tipoHonorario === 'cuota_litis') return s.porcentajeLitis ? `${s.porcentajeLitis}% de lo obtenido` : 'Cuota litis';
  if (s.precioBase === null || s.precioBase === undefined) return 'A cotizar';
  const monto = formatear(precioVigente(s), s.moneda);
  if (s.tipoHonorario === 'por_hora') return `${monto} por hora`;
  if (s.tipoHonorario === 'mixto') return `${s.precioDesde ? 'Desde ' : ''}${monto} + ${s.porcentajeLitis ?? '?'}%`;
  return `${s.precioDesde ? 'Desde ' : ''}${monto}`;
};

// Reparte el total en n cuotas iguales; la última absorbe el redondeo
export const repartirCuotas = (total, n, moneda) => {
  const cantidad = Math.max(1, Math.min(24, Math.floor(Number(n) || 1)));
  const base = moneda === 'UF' ? Math.floor((Number(total) / cantidad) * 100) / 100 : Math.floor(Number(total) / cantidad);
  return Array.from({ length: cantidad }, (_, i) => ({
    descripcion: i === 0 ? 'Al firmar el contrato' : `Cuota ${i + 1}`,
    monto: i === cantidad - 1 ? redondear(Number(total) - base * (cantidad - 1), moneda) : base,
    fechaEstimada: '',
  }));
};
