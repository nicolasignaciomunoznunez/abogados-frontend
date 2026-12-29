import { create } from 'zustand';
import { publico } from '../services/estudio';
import { AREAS_INICIALES } from '../domain/areasIniciales';

// Nombre del estudio y áreas: se piden una vez y se reutilizan en toda la web
export const useEstudioStore = create((set, get) => ({
  // Valores iniciales: el botón de WhatsApp funciona aunque la API todavía esté despertando.
  // Al cargar manda lo que diga el panel (sin número, el botón desaparece).
  estudio: { nombre: 'DJN Abogados', horasRespuesta: 24, whatsapp: '56937492604' },
  areas: AREAS_INICIALES,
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
