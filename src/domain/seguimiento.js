// Lista "Llamar hoy": por qué aparece cada cotización y cómo se anota el contacto
import { formatearFecha } from '../utils/formato';
import { aFecha, aTexto, sumarDias } from './fechas';

export const RESULTADOS_CONTACTO = {
  hablamos: 'Hablamos',
  no_contesto: 'No contestó',
  escribi: 'Le escribí',
};

const enDias = (n) => (n === 0 ? 'hoy' : n === 1 ? 'mañana' : `en ${n} días`);
const haceDias = (fecha, ahora) => {
  const n = Math.floor((ahora - new Date(fecha)) / 86400000);
  return n < 1 ? 'hoy' : `hace ${n} ${n === 1 ? 'día' : 'días'}`;
};

export const motivoSeguimiento = (c, ahora = new Date()) => {
  if (c.volverEl) return `Quedaste en volver a contactar el ${formatearFecha(c.volverEl)}`;
  if (c.fechaPrimeraVista) return `La vio ${haceDias(c.fechaPrimeraVista, ahora)} y no ha respondido`;
  return `Se envió ${haceDias(c.fechaEnvio, ahora)} y no la ha abierto`;
};

export const vencimiento = ({ diasRestantes: n, fechaVencimiento }) =>
  (n < 0 ? `Venció el ${formatearFecha(fechaVencimiento)}` : `Vence ${enDias(n)}`);

// Mañana si no contestó; en 3 días si ya hubo contacto (igual que el backend)
export const proximoContacto = (resultado, hoy) => aTexto(sumarDias(aFecha(hoy), resultado === 'no_contesto' ? 1 : 3));
