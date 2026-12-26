import { create } from 'zustand';
import { publico } from '../services/estudio';

// Nombre del estudio y áreas: se piden una vez y se reutilizan en toda la web
export const useEstudioStore = create((set, get) => ({
  estudio: { nombre: 'DJN Abogados', horasRespuesta: 24 },
  areas: [],
  cargado: false,
  cargar: async () => {
    if (get().cargado) return;
    set({ cargado: true });
    const anterior = get().estudio.nombre;
    try {
      const [e, a] = await Promise.all([publico.estudio(), publico.areas()]);
      set({ estudio: e.estudio, areas: a.areas });
      // Sin pisar el título propio de una página (hooks/useSeo)
      if (document.title === anterior) document.title = e.estudio.nombre;
    } catch {
      set({ cargado: false });
    }
  },
}));
