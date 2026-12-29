import { Link } from 'react-router-dom';
import { fotoArea, fotoAreaSet } from '../../domain/imagenes';

export default function TarjetaArea({ area, titulo = 'h2', compacta = false }) {
  const Titulo = titulo;
  if (compacta) {
    return (
      <Link to={`/areas/${area.slug}`} className="card group flex items-center gap-4 p-3 transition-shadow hover:shadow-md">
        <img src={fotoArea(area.slug)} srcSet={fotoAreaSet(area.slug)} sizes="(min-width: 640px) 171px, 142px" alt="" width="800" height="450" loading="lazy" className="h-20 w-20 flex-shrink-0 rounded-lg object-cover sm:h-24 sm:w-24" />
        <div className="min-w-0">
          <Titulo className="font-heading text-lg font-semibold text-primary-900 group-hover:text-primary-700">{area.nombre}</Titulo>
          {area.descripcion && <p className="mt-1 line-clamp-2 text-sm text-secondary-600">{area.descripcion}</p>}
        </div>
      </Link>
    );
  }
  return (
    <Link to={`/areas/${area.slug}`} className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-md">
      <div className="aspect-[16/9] overflow-hidden bg-primary-100">
        <img src={fotoArea(area.slug)} alt="" width="800" height="450" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <Titulo className="font-heading text-xl font-semibold text-primary-900 group-hover:text-primary-700">{area.nombre}</Titulo>
        {area.descripcion && <p className="mt-2 text-sm text-secondary-600">{area.descripcion}</p>}
        <p className="mt-auto pt-4 text-sm font-medium text-acento-700">Ver servicios y precios →</p>
      </div>
    </Link>
  );
}
