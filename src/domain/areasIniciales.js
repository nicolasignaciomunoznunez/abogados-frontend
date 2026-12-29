// Las áreas publicadas, para mostrarlas sin esperar a la API (dormida tarda cerca de un minuto).
// Al responder la API manda lo que diga el panel, así que no pasa nada si esta copia se atrasa.
export const AREAS_INICIALES = [
  { id: 1, slug: 'familia', nombre: 'Derecho de familia', descripcion: 'Divorcios, pensión de alimentos, cuidado personal, relación directa y regular y violencia intrafamiliar.' },
  { id: 2, slug: 'laboral', nombre: 'Derecho laboral', descripcion: 'Despidos, finiquitos, accidentes del trabajo, tutela de derechos y asesoría a empleadores.' },
  { id: 3, slug: 'civil', nombre: 'Derecho civil', descripcion: 'Contratos, cobro de deudas, indemnizaciones por daños y juicios civiles en general.' },
  { id: 4, slug: 'penal', nombre: 'Derecho penal', descripcion: 'Defensa en causas penales, querellas y representación de víctimas.' },
  { id: 5, slug: 'comercial', nombre: 'Derecho comercial', descripcion: 'Constitución y modificación de sociedades, contratos comerciales y asesoría a empresas.' },
  { id: 6, slug: 'inmobiliario', nombre: 'Derecho inmobiliario', descripcion: 'Compraventas, estudio de títulos, arriendos, desalojos y regularización de propiedades.' },
  { id: 7, slug: 'herencias', nombre: 'Herencias y sucesiones', descripcion: 'Posesión efectiva, testamentos y partición de herencias.' },
  { id: 8, slug: 'consumidor', nombre: 'Derecho del consumidor', descripcion: 'Reclamos y demandas contra empresas por productos o servicios defectuosos.' },
  { id: 9, slug: 'tributario', nombre: 'Derecho tributario', descripcion: 'Respuestas al SII, citaciones, liquidaciones y planificación tributaria.' },
  { id: 10, slug: 'migratorio', nombre: 'Derecho migratorio', descripcion: 'Visas, residencias, permanencia definitiva y nacionalidad.' },
];
