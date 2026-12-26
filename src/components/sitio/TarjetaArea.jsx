import { Link } from 'react-router-dom';
import { fotoArea } from '../../domain/imagenes';

export default function TarjetaArea({ area, titulo = 'h2' }) {
  const Titulo = titulo;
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
