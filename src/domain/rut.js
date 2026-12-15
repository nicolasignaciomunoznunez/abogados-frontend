// RUT chileno (misma regla que el backend): devuelve "12345678-5" o null
export const normalizarRut = (valor) => {
  const limpio = String(valor ?? '').replace(/[.\s-]/g, '').toUpperCase();
  if (!/^\d{7,8}[0-9K]$/.test(limpio)) return null;
  const cuerpo = limpio.slice(0, -1);
  const dv = limpio.slice(-1);
  let suma = 0;
  let multiplo = 2;
  for (let i = cuerpo.length - 1; i >= 0; i -= 1) {
    suma += Number(cuerpo[i]) * multiplo;
    multiplo = multiplo === 7 ? 2 : multiplo + 1;
  }
  const resto = 11 - (suma % 11);
  const esperado = resto === 11 ? '0' : resto === 10 ? 'K' : String(resto);
  return dv === esperado ? `${cuerpo}-${dv}` : null;
};

// 12345678-5 → 12.345.678-5
export const formatearRut = (rut) => {
  const n = normalizarRut(rut);
  if (!n) return rut || '';
  const [cuerpo, dv] = n.split('-');
  return `${Number(cuerpo).toLocaleString('es-CL')}-${dv}`;
};
