// Estados y reglas de las consultas (espejo de models/consultaModel.js del backend)
import { normalizarRut } from './rut';

export const ESTADOS_CONSULTA = {
  nueva: { etiqueta: 'Nueva', clase: 'bg-primary-100 text-primary-800' },
  respondida: { etiqueta: 'Respondida', clase: 'bg-secondary-100 text-secondary-700' },
  en_cotizacion: { etiqueta: 'En cotización', clase: 'bg-acento-100 text-acento-800' },
  cotizada: { etiqueta: 'Cotizada', clase: 'bg-warning-100 text-warning-800' },
  cerrada_ganada: { etiqueta: 'Ganada', clase: 'bg-success-100 text-success-800' },
  cerrada_perdida: { etiqueta: 'Perdida', clase: 'bg-error-100 text-error-700' },
  descartada: { etiqueta: 'Descartada', clase: 'bg-secondary-200 text-secondary-600' },
};

// Lo que ve el cliente en la página de seguimiento
export const ESTADO_PARA_CLIENTE = {
  nueva: 'Recibida: un abogado la revisará pronto',
  respondida: 'Respondida',
  en_cotizacion: 'Estamos preparando tu cotización',
  cotizada: 'Te enviamos una cotización',
  cerrada_ganada: 'Caso en curso',
  cerrada_perdida: 'Cerrada',
  descartada: 'Cerrada',
};

export const URGENCIAS = {
  baja: { etiqueta: 'Baja', clase: 'text-secondary-500' },
  media: { etiqueta: 'Media', clase: 'text-warning-700' },
  alta: { etiqueta: 'Alta', clase: 'text-error-700 font-semibold' },
};

export const SEMAFORO = {
  verde: { etiqueta: 'A tiempo', clase: 'bg-success-500' },
  amarillo: { etiqueta: 'Más de la mitad del plazo', clase: 'bg-warning-400' },
  rojo: { etiqueta: 'Fuera de plazo', clase: 'bg-error-500' },
  respondida: { etiqueta: 'Respondida', clase: 'bg-secondary-300' },
};

// La bandeja que ya se tenía, `minutos` después: avanza la espera y el semáforo de las que siguen
// sin responder (misma regla que controllers/consultaController.js del backend)
export const avanzarBandeja = (datos, minutos) => ({
  ...datos,
  consultas: datos.consultas.map((c) => {
    if (c.primeraRespuestaAt) return c;
    const minutosEspera = c.minutosEspera + minutos;
    const usado = minutosEspera / 60 / datos.horasRespuesta;
    return { ...c, minutosEspera, semaforo: usado >= 1 ? 'rojo' : usado >= 0.5 ? 'amarillo' : 'verde' };
  }),
});

export const ETIQUETA_TRANSICION = {
  nueva: 'Reabrir',
  respondida: 'Marcar como respondida',
  en_cotizacion: 'Pasar a en cotización',
  cerrada_ganada: 'Cerrar como ganada',
  cerrada_perdida: 'Cerrar como perdida',
};

// Validación del formulario "Cotiza tu caso" por paso. Devuelve { campo: mensaje }.
export const validarPasoConsulta = (paso, datos) => {
  const errores = {};
  if (paso === 'caso') {
    if (!datos.descripcion?.trim()) errores.descripcion = 'Cuéntanos tu caso';
    else if (datos.descripcion.trim().length < 15) errores.descripcion = 'Escribe un poco más (mínimo 15 caracteres)';
    else if (datos.descripcion.length > 5000) errores.descripcion = 'Máximo 5000 caracteres';
  }
  if (paso === 'datos') {
    if (!datos.nombre?.trim()) errores.nombre = 'Escribe tu nombre';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email?.trim() || '')) errores.email = 'Email inválido';
    if (datos.rut && !normalizarRut(datos.rut)) errores.rut = 'RUT inválido';
    if (!datos.consentimientoDatos) errores.consentimientoDatos = 'Debes aceptar para poder enviar la consulta';
  }
  return errores;
};
