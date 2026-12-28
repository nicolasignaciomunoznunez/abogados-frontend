import { Link } from 'react-router-dom';
import { precioServicio, TIPOS_HONORARIO } from '../../domain/cotizaciones';
import LineaDescuento from './LineaDescuento';
import { formatearMonto } from '../../utils/formato';

export default function TarjetaServicio({ servicio }) {
  return (
    <article className="card flex flex-col p-5">
      <h3 className="font-heading text-lg font-semibold text-primary-900">{servicio.nombre}</h3>
      {servicio.descripcion && <p className="mt-1 text-sm text-secondary-600">{servicio.descripcion}</p>}
      <p className="mt-3 text-xl font-semibold text-secondary-900">{precioServicio(servicio, formatearMonto)}<LineaDescuento servicio={servicio} /></p>
      <p className="mt-1 text-xs text-secondary-500">
        {TIPOS_HONORARIO[servicio.tipoHonorario]}{servicio.duracionEstimada ? ` · Tiempo estimado: ${servicio.duracionEstimada}` : ''}
      </p>
      {servicio.incluye && (
        <p className="mt-3 text-sm text-secondary-600"><span className="font-medium text-secondary-800">Incluye: </span>{servicio.incluye}</p>
      )}
      <div className="mt-auto pt-4">
        <Link to={`/cotizar?servicio=${servicio.id}`} className="btn-primary w-full">Cotizar este servicio</Link>
      </div>
    </article>
  );
}
