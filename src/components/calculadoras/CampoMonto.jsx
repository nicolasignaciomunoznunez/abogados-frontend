import { clsx } from 'clsx';
import Campo from '../ui/Campo';

// Monto en pesos: muestra los puntos de miles mientras se escribe y entrega solo dígitos
export default function CampoMonto({ id, valor, onCambiar, error, ...campo }) {
  return (
    <Campo id={id} error={error} {...campo}>
      <div className="relative">
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-secondary-500">$</span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          className={clsx('input !pl-7', error && 'input-error')}
          value={valor ? Number(valor).toLocaleString('es-CL', { useGrouping: 'always' }) : ''}
          onChange={(e) => onCambiar(e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 9))}
        />
      </div>
    </Campo>
  );
}
