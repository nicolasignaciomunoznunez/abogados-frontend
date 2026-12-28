import { create } from 'zustand';
import { cotizaciones } from '../services/estudio';

// Clientes por contactar hoy: la lista la usa /panel/seguimiento y el número, el menú del panel
export const useSeguimientoStore = create((set) => ({
  lista: null,
  dias: 3,
  error: false,
  cargar: async () => {
    try {
      const r = await cotizaciones.seguimiento();
      set({ lista: r.cotizaciones, dias: r.dias, error: false });
    } catch {
      set({ error: true });
    }
  },
}));
