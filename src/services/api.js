import axios from 'axios';

// En desarrollo /api (proxy de Vite). En Vercel, VITE_API_URL apunta a Render.
export const API_URL = import.meta.env.VITE_API_URL || '/api';

// Render Free tarda cerca de un minuto en despertar: con menos espera, la primera visita fallaría
export const api = axios.create({ baseURL: API_URL, timeout: 90000 });

const CLAVE_SESION = 'sesion-estudio';

export const leerToken = () => {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_SESION))?.state?.token || null;
  } catch {
    return null;
  }
};

// Aviso de servidor lento: Render Free tarda en despertar (igual que InfraExpert)
const MS_LENTO = 4000;
let lentas = 0;
const emitirLentas = () => window.dispatchEvent(new CustomEvent('api:lenta', { detail: lentas }));

api.interceptors.request.use((config) => {
  const token = leerToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (config.data instanceof FormData) delete config.headers['Content-Type'];
  config.__timer = setTimeout(() => {
    config.__lenta = true;
    lentas += 1;
    emitirLentas();
  }, MS_LENTO);
  return config;
});

const terminar = (config) => {
  if (!config) return;
  clearTimeout(config.__timer);
  if (config.__lenta) {
    config.__lenta = false;
    lentas = Math.max(0, lentas - 1);
    emitirLentas();
  }
};

// Mientras el servidor despierta puede cortar la conexión o responder 502/503. Las lecturas
// se reintentan solas; los envíos no, para no duplicar una consulta o un pago.
const PAUSAS_REINTENTO = [2000, 5000, 10000];
const puedeReintentar = (error) => {
  const { config, response, code } = error;
  if (!config || config.method !== 'get' || ['ECONNABORTED', 'ERR_CANCELED'].includes(code)) return false;
  return (config.__intentos || 0) < PAUSAS_REINTENTO.length && (!response || [502, 503, 504].includes(response.status));
};

// Un 401 fuera de /auth y /publico significa sesión vencida: cerrar y llevar al ingreso
api.interceptors.response.use(
  (r) => {
    terminar(r.config);
    return r;
  },
  async (error) => {
    terminar(error.config);
    if (puedeReintentar(error)) {
      const intento = error.config.__intentos || 0;
      error.config.__intentos = intento + 1;
      await new Promise((listo) => setTimeout(listo, PAUSAS_REINTENTO[intento]));
      return api(error.config);
    }
    const url = error.config?.url || '';
    if (error.response?.status === 401 && !url.startsWith('/auth') && !url.startsWith('/publico')) {
      const { useAuthStore } = await import('../stores/authStore');
      useAuthStore.getState().cerrarLocal();
      if (!window.location.pathname.startsWith('/ingresar')) {
        window.location.assign(`/ingresar?volver=${encodeURIComponent(window.location.pathname)}`);
      }
    }
    return Promise.reject(error);
  }
);

// Mensaje legible de un error de la API
export const mensajeError = (error, porDefecto = 'Ocurrió un error. Intenta nuevamente.') => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.code === 'ECONNABORTED') return 'El servidor tardó demasiado en responder. Intenta nuevamente.';
  if (error?.message === 'Network Error') return 'No hay conexión con el servidor.';
  return porDefecto;
};

// Descarga un PDF (u otro binario) con el token y devuelve un Blob
export const descargarBlob = async (url, params) => {
  const r = await api.get(url, { params, responseType: 'blob' });
  return r.data;
};

export { CLAVE_SESION };
