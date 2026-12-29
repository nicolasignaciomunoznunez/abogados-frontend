import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api, CLAVE_SESION } from '../services/api';

// Sesión: token JWT en localStorage (Bearer), como en InfraExpert.
// Al abrir la app se valida con el backend (verificarSesion).
export const useAuthStore = create(
  persist(
    (set, get) => ({
      usuario: null,
      token: null,
      verificada: false,

      // Devuelve el usuario, o { requiereCodigo } si es del estudio: hay que repetir con el código del correo
      ingresar: async (email, password, codigo) => {
        const { data } = await api.post('/auth/iniciar-sesion', { email, password, codigo });
        if (data.requiereCodigo) return data;
        set({ usuario: data.usuario, token: data.token, verificada: true });
        return data.usuario;
      },

      registrar: async (datos) => {
        const { data } = await api.post('/auth/registrar', datos);
        set({ token: data.token, usuario: null });
        return data;
      },

      verificarEmail: async (email, code) => {
        const { data } = await api.post('/auth/verificar-email', { email, code });
        return data;
      },

      verificarSesion: async () => {
        if (!get().token) {
          set({ verificada: true, usuario: null });
          return null;
        }
        try {
          const { data } = await api.get('/auth/verificar-autenticacion');
          set({ usuario: data.success ? data.usuario : null, token: data.success ? get().token : null, verificada: true });
          return data.usuario;
        } catch {
          set({ verificada: true });
          return get().usuario;
        }
      },

      salir: async () => {
        try { await api.post('/auth/cerrar-sesion'); } catch { /* da igual: se borra local */ }
        get().cerrarLocal();
      },

      cerrarLocal: () => set({ usuario: null, token: null }),
    }),
    {
      name: CLAVE_SESION,
      partialize: (s) => ({ token: s.token, usuario: s.usuario }),
    }
  )
);

export const esEstudio = (u) => ['superadmin', 'admin', 'abogado'].includes(u?.rol);
export const esAdmin = (u) => ['superadmin', 'admin'].includes(u?.rol);
