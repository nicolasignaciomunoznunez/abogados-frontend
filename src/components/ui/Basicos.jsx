import { clsx } from 'clsx';
import Spinner from './Spinner';

export function Insignia({ clase, children }) {
  return <span className={clsx('badge', clase)}>{children}</span>;
}

export function Cargando({ texto = 'Cargando...' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-secondary-500" role="status">
      <Spinner className="w-5 h-5" /> {texto}
    </div>
  );
}

export function ErrorCarga({ mensaje, onReintentar }) {
  return (
    <div className="card p-6 text-center" role="alert">
      <p className="text-error-700">{mensaje}</p>
      {onReintentar && <button type="button" className="btn-secondary mt-4" onClick={() => onReintentar()}>Reintentar</button>}
    </div>
  );
}

export function EstadoVacio({ titulo, descripcion, accion }) {
  return (
    <div className="card px-6 py-12 text-center">
      <p className="font-heading text-lg text-secondary-800">{titulo}</p>
      {descripcion && <p className="mt-1 text-sm text-secondary-500">{descripcion}</p>}
      {accion && <div className="mt-5">{accion}</div>}
    </div>
  );
}

// Pestañas simples (filtros por estado, secciones del catálogo)
export function Pestanas({ opciones, valor, onCambiar, etiqueta }) {
  return (
    <div role="tablist" aria-label={etiqueta} className="flex gap-1 overflow-x-auto border-b border-secondary-200">
      {opciones.map((o) => (
        <button
          key={o.valor}
          type="button"
          role="tab"
          aria-selected={valor === o.valor}
          onClick={() => onCambiar(o.valor)}
          className={clsx(
            'whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium -mb-px',
            valor === o.valor ? 'border-primary-700 text-primary-800' : 'border-transparent text-secondary-500 hover:text-secondary-800'
          )}
        >
          {o.etiqueta}
          {o.cantidad !== undefined && <span className="ml-1.5 rounded-full bg-secondary-100 px-1.5 text-xs text-secondary-600">{o.cantidad}</span>}
        </button>
      ))}
    </div>
  );
}
