import { useEffect } from 'react';
import { SEO } from '../domain/seo';

// Título y descripción propios de la página; al salir vuelven los generales del sitio
export function useSeo(ruta) {
  useEffect(() => {
    const { titulo, descripcion } = SEO[ruta];
    const meta = document.querySelector('meta[name="description"]');
    const anterior = { titulo: document.title, descripcion: meta?.content };
    document.title = titulo;
    if (meta) meta.content = descripcion;
    return () => {
      // Si se entró directo a esta página, el título anterior es el suyo: se usa el del sitio
      document.title = anterior.titulo === titulo ? 'DJN Abogados' : anterior.titulo;
      if (meta && anterior.descripcion) meta.content = anterior.descripcion;
      document.querySelector('link[rel="canonical"]')?.remove();
    };
  }, [ruta]);
}
