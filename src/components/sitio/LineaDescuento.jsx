import { precioNormal } from '../../domain/cotizaciones';
import { formatearMonto } from '../../utils/formato';

// "10% de descuento. Antes: desde $450.000" bajo el precio; nada si el servicio no tiene descuento
export default function LineaDescuento({ servicio }) {
  const normal = precioNormal(servicio, formatearMonto);
  if (!normal) return null;
  return (
    <span className="mt-1 block text-sm font-normal text-secondary-600">
      <span className="font-semibold text-acento-700">{servicio.descuento}% de descuento.</span> Antes: <s>{normal.replace('Desde', 'desde')}</s>
    </span>
  );
}
