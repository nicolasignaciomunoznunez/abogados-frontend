import { useState } from 'react';
import { repartirCuotas, sumaCuotas } from '../../domain/cotizaciones';
import { formatearMonto } from '../../utils/formato';
import { Insignia } from '../ui/Basicos';

// Calendario de cuotas de la cotización o de un plan. `children` va junto a "+ Cuota" (por ejemplo, guardar).
// `pagadas`: números de las cuotas ya pagadas.
export default function CuotasCotizacion({ cuotas, setCuotas, total, moneda, soloLectura, pagadas = [], children }) {
  const [cantidad, setCantidad] = useState(3);
  const m = (v) => formatearMonto(v, moneda);
  const diferencia = cuotas.length ? Math.round((sumaCuotas(cuotas) - total) * 100) / 100 : 0;
  const cambiar = (i, campo) => (e) => setCuotas(cuotas.map((x, j) => (j === i ? { ...x, [campo]: e.target.value } : x)));

  return (
    <div className="rounded-lg border border-secondary-200 p-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h3 className="text-sm font-semibold text-secondary-800">Cuotas</h3>
        {!soloLectura && (
          <div className="flex items-end gap-2">
            <label htmlFor="nCuotas" className="text-xs text-secondary-600">Repartir en</label>
            <input id="nCuotas" type="number" min="1" max="24" className="input w-20 py-1" value={cantidad} onChange={(e) => setCantidad(e.target.value)} />
            <button type="button" className="btn-secondary min-h-0 py-1" onClick={() => setCuotas(repartirCuotas(total, cantidad, moneda))}>Repartir</button>
          </div>
        )}
      </div>
      <ul className="mt-3 space-y-2">
        {cuotas.map((q, i) => (
          <li key={i} className="grid grid-cols-12 gap-2">
            <input aria-label={`Descripción cuota ${i + 1}`} className="input col-span-5 py-1.5" disabled={soloLectura} value={q.descripcion} maxLength={150} placeholder={`Cuota ${i + 1}`} onChange={cambiar(i, 'descripcion')} />
            <input aria-label={`Monto cuota ${i + 1}`} type="number" min="0" className="input col-span-3 py-1.5 text-right" disabled={soloLectura} value={q.monto} onChange={cambiar(i, 'monto')} />
            <input aria-label={`Fecha cuota ${i + 1}`} type="date" className="input col-span-3 px-2 py-1.5" disabled={soloLectura} value={q.fechaEstimada} onChange={cambiar(i, 'fechaEstimada')} />
            {pagadas.includes(i + 1) && <span className="col-span-12 -mt-1 mb-2 justify-self-start"><Insignia clase="bg-success-100 text-success-800">Pagada</Insignia></span>}
            {!soloLectura && <button type="button" aria-label={`Quitar cuota ${i + 1}`} className="col-span-1 text-secondary-400 hover:text-error-600" onClick={() => setCuotas(cuotas.filter((_, j) => j !== i))}>✕</button>}
          </li>
        ))}
      </ul>
      {diferencia !== 0 && <p className="mt-2 text-sm text-warning-700">Las cuotas suman {m(sumaCuotas(cuotas))}, {diferencia > 0 ? 'más' : 'menos'} que el total ({m(total)}).</p>}
      {!soloLectura && (
        <div className="mt-3 flex gap-2">
          <button type="button" className="btn-ghost" onClick={() => setCuotas([...cuotas, { descripcion: '', monto: 0, fechaEstimada: '' }])}>+ Cuota</button>
          {children}
        </div>
      )}
    </div>
  );
}
