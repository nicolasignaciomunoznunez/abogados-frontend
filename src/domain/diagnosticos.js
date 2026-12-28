// Diagnóstico en línea. Las preguntas y las reglas vienen de la API (services/diagnosticos).
import { formatearFecha, formatearMonto } from '../utils/formato';

/** Error de la respuesta a una pregunta, o null. La API valida de nuevo y con más detalle. */
export const errorRespuesta = (pregunta, valor) => {
  const vacia = valor === undefined || valor === null || valor === '' || (Array.isArray(valor) && !valor.length);
  if (!vacia || pregunta.opcional) return null;
  return pregunta.tipo === 'fecha' ? 'Indica la fecha' : 'Elige una opción';
};

const enTexto = (p, valor) => {
  if (p.tipo === 'fecha') return formatearFecha(valor);
  if (p.tipo === 'monto') return formatearMonto(valor);
  return p.opciones.find((o) => o.valor === valor)?.etiqueta;
};

/**
 * Texto que llega al formulario "Cotiza tu caso" (la persona lo puede editar).
 * Sin las preguntas de opción múltiple: pueden traer datos sensibles y el abogado ya las ve en el diagnóstico.
 */
export const resumenDiagnostico = (preguntas, respuestas) => [
  'Hice el diagnóstico de despido de la web.',
  ...preguntas
    .filter((p) => p.tipo !== 'varias' && respuestas[p.id])
    .map((p) => `${p.texto} ${enTexto(p, respuestas[p.id])}.`),
  '', 'Quiero que revisen mi caso: ',
].join('\n');
