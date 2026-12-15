import { create } from 'zustand';
import { publico } from '../services/estudio';

// Nombre del estudio y áreas: se piden una vez y se reutilizan en toda la web
export const useEstudioStore = create((set, get) => ({
  estudio: { nombre: 'Estudio Jurídico', horasRespuesta: 24 },
  areas: [],
  cargado: false,
  cargar: async () => {
    if (get().cargado) return;
    set({ cargado: true });
    try {
      const [e, a] = await Promise.all([publico.estudio(), publico.areas()]);
      set({ estudio: e.estudio, areas: a.areas });
      document.title = e.estudio.nombre;
    } catch {
      set({ cargado: false });
    }
  },
}));
