// Formatos chilenos para montos, fechas y tiempos

export const formatearMonto = (monto, moneda = 'CLP') => {
  if (monto === null || monto === undefined || monto === '') return '-';
  const n = Number(monto) || 0;
  if (moneda === 'UF') return `UF ${n.toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return `$${Math.round(n).toLocaleString('es-CL')}`;
};

// 'AAAA-MM-DD' (columnas DATE) se muestra tal cual, sin pasar por zonas horarias
export const formatearFecha = (valor) => {
  if (!valor) return '-';
  if (typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor)) return valor.split('-').reverse().join('-');
  const d = new Date(valor);
  return Number.isNaN(d.getTime()) ? '-' : d.toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

export const formatearFechaHora = (valor) => {
  if (!valor) return '-';
  const d = new Date(valor);
  return Number.isNaN(d.getTime())
    ? '-'
    : d.toLocaleString('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

// "hace 5 min", "hace 3 h", "hace 2 días"
export const tiempoRelativo = (valor) => {
  if (!valor) return '';
  const min = Math.round((Date.now() - new Date(valor).getTime()) / 60000);
  return `hace ${duracion(min)}`;
};

// 75 → "1 h 15 min"; 3000 → "2 días 2 h"
export const duracion = (minutos) => {
  const m = Math.max(0, Math.round(Number(minutos) || 0));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return m % 60 ? `${h} h ${m % 60} min` : `${h} h`;
  const dias = Math.floor(h / 24);
  return h % 24 ? `${dias} ${dias === 1 ? 'día' : 'días'} ${h % 24} h` : `${dias} ${dias === 1 ? 'día' : 'días'}`;
};

export const formatearBytes = (bytes) => {
  const b = Number(bytes) || 0;
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${Math.round(b / 1024)} KB`;
  return `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
};

