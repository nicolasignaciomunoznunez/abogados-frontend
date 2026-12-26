// Estados y reglas del portal del caso (espejo de models/casoModel.js del backend)

export const ESTADOS_CASO = {
  activo: { etiqueta: 'En curso', clase: 'bg-success-100 text-success-800' },
  en_pausa: { etiqueta: 'En pausa', clase: 'bg-warning-100 text-warning-800' },
  cerrado: { etiqueta: 'Terminado', clase: 'bg-secondary-200 text-secondary-600' },
};

export const TIPOS_FECHA = { audiencia: 'Audiencia', plazo: 'Plazo', tramite: 'Trámite', otro: 'Otro' };

// Las fechas del caso son días de Chile ('AAAA-MM-DD'), sin importar dónde esté el navegador
export const hoyEnChile = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Santiago' });

// La API las manda de la más antigua a la más lejana. Hoy cuenta como próxima; las pasadas van de la más reciente hacia atrás.
export const separarFechas = (fechas, hoy = hoyEnChile()) => ({
  proximas: fechas.filter((f) => f.fecha >= hoy),
  pasadas: fechas.filter((f) => f.fecha < hoy).reverse(),
});

// '2027-03-10' → "miércoles, 10 de marzo de 2027"
export const fechaLarga = (fecha) => new Date(`${fecha}T00:00:00Z`)
  .toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

// Solo se enlaza lo que es un link web (la videollamada); una dirección queda como texto
export const esLink = (texto) => /^https?:\/\/\S+$/i.test(texto || '');
