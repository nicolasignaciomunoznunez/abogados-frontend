// Fechas 'AAAA-MM-DD' sin zona horaria y feriados legales de Chile
const MS_DIA = 86400000;

export const aFecha = (texto) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto || '');
  if (!m) return null;
  const f = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return f.getUTCDate() === +m[3] && +m[1] >= 1900 && +m[1] <= 2100 ? f : null;
};
export const aTexto = (fecha) => fecha.toISOString().slice(0, 10);
export const sumarDias = (fecha, n) => new Date(fecha.getTime() + n * MS_DIA);

// 31 de enero + 1 mes = 28 (o 29) de febrero
export const sumarMeses = (fecha, n) => {
  const primero = new Date(Date.UTC(fecha.getUTCFullYear(), fecha.getUTCMonth() + n, 1));
  const ultimoDia = new Date(Date.UTC(primero.getUTCFullYear(), primero.getUTCMonth() + 1, 0)).getUTCDate();
  return sumarDias(primero, Math.min(fecha.getUTCDate(), ultimoDia) - 1);
};

// Meses completos y días sobrantes entre dos fechas
export const mesesYDias = (desde, hasta) => {
  let meses = (hasta.getUTCFullYear() - desde.getUTCFullYear()) * 12 + hasta.getUTCMonth() - desde.getUTCMonth();
  if (sumarMeses(desde, meses) > hasta) meses -= 1;
  return { meses, dias: Math.round((hasta - sumarMeses(desde, meses)) / MS_DIA) };
};

const domingoDePascua = (a) => {
  const g = a % 19;
  const c = Math.floor(a / 100);
  const h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30;
  const i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11));
  const j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7;
  const l = i - j;
  const mes = 3 + Math.floor((l + 40) / 44);
  return new Date(Date.UTC(a, mes - 1, l + 28 - 31 * Math.floor(mes / 4)));
};

// 29 de junio y 12 de octubre: de martes a jueves pasan al lunes anterior, y en viernes al lunes siguiente
const aLunes = (fecha) => {
  const d = fecha.getUTCDay();
  if (d >= 2 && d <= 4) return sumarDias(fecha, 1 - d);
  return d === 5 ? sumarDias(fecha, 3) : fecha;
};

const cache = new Map();
/** Feriados nacionales permanentes de un año (sin elecciones ni feriados regionales o de una sola vez). */
export const feriadosDe = (anio) => {
  if (cache.has(anio)) return cache.get(anio);
  const dia = (mes, d) => new Date(Date.UTC(anio, mes - 1, d));
  const pascua = domingoDePascua(anio);
  const lista = [
    dia(1, 1), sumarDias(pascua, -2), sumarDias(pascua, -1), dia(5, 1), dia(5, 21),
    dia(6, anio % 4 < 2 ? 20 : 21), // solsticio de invierno: Pueblos Indígenas
    aLunes(dia(6, 29)), dia(7, 16), dia(8, 15), dia(9, 18), dia(9, 19), aLunes(dia(10, 12)),
    dia(11, 1), dia(12, 8), dia(12, 25),
  ];
  if (dia(1, 2).getUTCDay() === 1) lista.push(dia(1, 2));
  if ([1, 5].includes(dia(9, 17).getUTCDay())) lista.push(dia(9, 17));
  if (dia(9, 20).getUTCDay() === 5) lista.push(dia(9, 20));
  // Iglesias evangélicas: si cae martes pasa al viernes anterior y si cae miércoles, al viernes siguiente
  const reforma = dia(10, 31);
  lista.push(sumarDias(reforma, { 2: -4, 3: 2 }[reforma.getUTCDay()] || 0));
  const fechas = new Set(lista.map(aTexto));
  cache.set(anio, fechas);
  return fechas;
};

// Para el feriado legal el sábado siempre es inhábil (art. 69 del Código del Trabajo)
export const esHabil = (fecha) => ![0, 6].includes(fecha.getUTCDay()) && !feriadosDe(fecha.getUTCFullYear()).has(aTexto(fecha));
