import toast from 'react-hot-toast';
import { descargarBlob, mensajeError } from '../services/api';

// Baja un archivo de la API (con el token de la sesión) y lo guarda con su nombre
export const descargarArchivo = async (url, nombre, params) => {
  try {
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(await descargarBlob(url, params));
    enlace.download = nombre;
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(enlace.href), 10000);
  } catch (err) {
    // Con responseType blob el cuerpo del error no viene como JSON
    toast.error(err.response?.status === 404 ? 'El archivo ya no está disponible' : mensajeError(err, 'No se pudo descargar el archivo'));
  }
};
