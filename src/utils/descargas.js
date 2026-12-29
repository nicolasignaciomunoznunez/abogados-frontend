import toast from 'react-hot-toast';
import { descargarBlob, mensajeError } from '../services/api';

const bajar = (href, nombre) => {
  const enlace = document.createElement('a');
  enlace.href = href;
  enlace.download = nombre;
  enlace.rel = 'noreferrer';
  enlace.click();
};

// Baja un documento de la API (con el token de la sesión) y lo guarda con su nombre. La API revisa
// el acceso y entrega un link directo al archivo que dura un minuto, para no gastar tráfico del
// servidor. Si no usa bucket, responde el archivo mismo.
export const descargarArchivo = async (url, nombre, params) => {
  try {
    const blob = await descargarBlob(url, { ...params, enlace: 1 });
    // Los documentos son PDF, imágenes o Word: un JSON solo puede ser la respuesta con el link
    if (blob.type.includes('json')) {
      bajar(JSON.parse(await blob.text()).url, nombre);
      return;
    }
    const local = URL.createObjectURL(blob);
    bajar(local, nombre);
    setTimeout(() => URL.revokeObjectURL(local), 10000);
  } catch (err) {
    // Con responseType blob el cuerpo del error no viene como JSON
    toast.error(err.response?.status === 404 ? 'El archivo ya no está disponible' : mensajeError(err, 'No se pudo descargar el archivo'));
  }
};
