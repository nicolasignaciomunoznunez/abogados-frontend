// Plazo legal de una consulta. nivel lo calcula la API (models/plazoModel.js)
export const NIVEL_PLAZO = {
  critico: 'bg-error-100 text-error-700',
  proximo: 'bg-warning-100 text-warning-800',
  normal: 'bg-secondary-100 text-secondary-700',
  vencido: 'bg-secondary-200 text-secondary-600',
};

export const cuantoFalta = (dias) => {
  if (dias < 0) return dias === -1 ? 'venció ayer' : `venció hace ${-dias} días`;
  if (dias === 0) return 'vence hoy';
  return dias === 1 ? 'vence mañana' : `vence en ${dias} días`;
};

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
/** '2027-03-11' → '11 de marzo de 2027' */
export const fechaEnPalabras = (fecha) => {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  return `${dia} de ${MESES[mes - 1]} de ${anio}`;
};
