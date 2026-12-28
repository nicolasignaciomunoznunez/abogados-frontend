import { clsx } from 'clsx';
import { precioHonorarios } from '../domain/cotizaciones';
import { formatearMonto } from '../utils/formato';

// Tarjetas para comparar los planes de una cotización y elegir uno
export default function ElegirPlan({ planes, moneda, elegidoId, onElegir }) {
  return (
    <fieldset>
      <legend className="mb-4 font-heading text-xl font-semibold text-primary-900">Elige el plan que más te acomode</legend>
      <div className={clsx('grid gap-4', planes.length === 3 ? 'lg:grid-cols-3' : 'sm:grid-cols-2')}>
        {planes.map((p) => {
          const activo = p.id === elegidoId;
          return (
            <label key={p.id} className={clsx(
              'card flex cursor-pointer flex-col p-5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-500',
              activo ? 'border-primary-600 bg-primary-50/50 ring-1 ring-primary-600' : 'hover:border-primary-400',
            )}>
              <span className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-2">
                  <input type="radio" name="plan" className="h-4 w-4 flex-shrink-0 accent-primary-600" checked={activo} onChange={() => onElegir(p.id)} />
                  <span className="min-w-0 break-words font-semibold text-secondary-900">{p.nombre}</span>
                </span>
                {p.recomendado && <span className="badge bg-acento-100 text-acento-800">Recomendado</span>}
              </span>
              <span className="mt-3 text-xl font-semibold text-primary-900">{precioHonorarios(p, formatearMonto, moneda)}</span>
              {p.descripcion && <span className="mt-1 text-sm text-secondary-600">{p.descripcion}</span>}
              {p.items.length > 0 && (
                <span className="mt-4 block space-y-1.5 border-t border-secondary-200 pt-3 text-sm text-secondary-700">
                  {p.items.map((i, n) => (
                    <span key={n} className="flex gap-2"><span aria-hidden="true" className="text-success-700">✓</span><span className="min-w-0 break-words">{i.descripcion}</span></span>
                  ))}
                </span>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
