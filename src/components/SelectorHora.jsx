import { useEffect, useState } from 'react';
import { clsx } from 'clsx';
import { fueraDeChile, partesDia } from '../domain/reuniones';

/**
 * Elige día y hora. `dias`: [{ fecha, horas: [{ inicio, hora, abogadoId }] }] de la API.
 * `valor` es la hora elegida (el objeto) o null.
 */
export default function SelectorHora({ dias, valor, onElegir }) {
  const [fecha, setFecha] = useState(dias[0]?.fecha);

  // Al recargar las horas, el día abierto puede haber quedado sin cupos
  useEffect(() => {
    if (!dias.some((d) => d.fecha === fecha)) setFecha(dias[0]?.fecha);
  }, [dias, fecha]);

  const dia = dias.find((d) => d.fecha === fecha) || dias[0];
  if (!dia) return null;

  return (
    <div>
      <div role="group" aria-label="Día" className="flex gap-2 overflow-x-auto p-1">
        {dias.map((d) => {
          const p = partesDia(d.fecha);
          const activo = d.fecha === dia.fecha;
          return (
            <button key={d.fecha} type="button" aria-pressed={activo} aria-label={p.completo} onClick={() => setFecha(d.fecha)}
              className={clsx('flex w-16 flex-shrink-0 flex-col items-center rounded-lg border px-2 py-2 text-xs',
                activo ? 'border-primary-700 bg-primary-700 text-white' : 'border-secondary-200 bg-white text-secondary-600 hover:border-primary-400')}>
              {p.semana}
              <span className="text-lg font-semibold leading-tight">{p.numero}</span>
              {p.mes}
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-sm font-medium text-secondary-900">{partesDia(dia.fecha).completo}</p>
      <div role="group" aria-label="Hora" className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
        {dia.horas.map((h) => {
          const activa = valor?.inicio === h.inicio;
          return (
            <button key={h.inicio} type="button" aria-pressed={activa} onClick={() => onElegir(h)}
              className={clsx('min-h-[44px] rounded-lg border text-sm font-medium',
                activa ? 'border-primary-700 bg-primary-700 text-white' : 'border-secondary-300 bg-white text-secondary-800 hover:border-primary-500')}>
              {h.hora}
            </button>
          );
        })}
      </div>
      {fueraDeChile() && <p className="mt-3 text-xs text-secondary-500">Las horas están en hora de Chile, distinta a la de tu dispositivo.</p>}
    </div>
  );
}
