// Reuniones: etiquetas, fechas y calendario. Todas las horas se muestran en hora
// de Chile, aunque quien mire esté en otro país (la reunión es con el estudio).
const ZONA = 'America/Santiago';

export const MODALIDADES = { videollamada: 'Videollamada', presencial: 'Presencial' };

export const ESTADOS_REUNION = {
  confirmada: { etiqueta: 'Confirmada', clase: 'bg-success-100 text-success-800' },
  cancelada: { etiqueta: 'Cancelada', clase: 'bg-secondary-200 text-secondary-600' },
  realizada: { etiqueta: 'Realizada', clase: 'bg-primary-100 text-primary-800' },
  no_asistio: { etiqueta: 'No asistió', clase: 'bg-warning-100 text-warning-800' },
};

export const DIAS_SEMANA = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

export const horaChile = (valor) =>
  new Intl.DateTimeFormat('es-CL', { timeZone: ZONA, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(valor));

// "Lunes 4 de enero, 09:30"
export const fechaReunion = (valor) => {
  const dia = new Intl.DateTimeFormat('es-CL', { timeZone: ZONA, weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(valor));
  return `${mayuscula(dia.replace(',', ''))}, ${horaChile(valor)}`;
};

// 'AAAA-MM-DD' es un día del calendario: se formatea en UTC para que no se corra
export const partesDia = (fecha) => {
  const d = new Date(`${fecha}T00:00:00Z`);
  const parte = (opciones) => new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC', ...opciones }).format(d).replace('.', '');
  return {
    semana: mayuscula(parte({ weekday: 'short' })),
    numero: String(d.getUTCDate()),
    mes: parte({ month: 'short' }),
    completo: mayuscula(parte({ weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '')),
  };
};

// Fuera de Chile conviene avisar que la hora no es la local
export const fueraDeChile = (ahora = new Date()) => {
  const hora = (timeZone) => new Intl.DateTimeFormat('es-CL', { timeZone, day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(ahora);
  return hora(ZONA) !== hora(undefined);
};

const paraGoogle = (valor) => new Date(valor).toISOString().replace(/[-:]|\.\d{3}/g, '');

export const urlGoogleCalendar = (r, estudio) => {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Reunión con ${r.abogado} (${estudio})`,
    dates: `${paraGoogle(r.inicio)}/${paraGoogle(r.fin)}`,
    details: `Código ${r.codigo}`,
    location: (r.modalidad === 'videollamada' ? r.linkVideollamada : r.direccion) || '',
  });
  return `https://calendar.google.com/calendar/render?${params}`;
};

// Horarios de la API ([{ diaSemana, horaInicio, horaFin }]) ↔ filas del formulario por día
export const horariosPorDia = (horarios) =>
  DIAS_SEMANA.map((_, i) => horarios
    .filter((h) => h.diaSemana === i + 1)
    .map(({ horaInicio, horaFin }) => ({ horaInicio, horaFin })));

export const horariosParaApi = (porDia) =>
  porDia.flatMap((tramos, i) => tramos.map((t) => ({ diaSemana: i + 1, ...t })));

// Primer error de un día, o null
export const errorDelDia = (tramos) => {
  if (tramos.some((t) => !t.horaInicio || !t.horaFin)) return 'Completa las horas';
  if (tramos.some((t) => t.horaInicio >= t.horaFin)) return 'El término debe ser posterior al inicio';
  const orden = [...tramos].sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));
  return orden.some((t, i) => i > 0 && t.horaInicio < orden[i - 1].horaFin) ? 'Los horarios se cruzan' : null;
};
