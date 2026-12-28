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

export const sumaCuotas = (cuotas) => cuotas.reduce((s, q) => s + (Number(q.monto) || 0), 0);

// Texto del precio de un servicio del catálogo: "Desde $650.000", "20% de lo obtenido", "$80.000 por hora"
export const precioServicio = (s, formatear) => {
  if (s.tipoHonorario === 'cuota_litis') return s.porcentajeLitis ? `${s.porcentajeLitis}% de lo obtenido` : 'Cuota litis';
  if (s.precioBase === null || s.precioBase === undefined) return 'A cotizar';
  const monto = formatear(s.precioBase, s.moneda);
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
