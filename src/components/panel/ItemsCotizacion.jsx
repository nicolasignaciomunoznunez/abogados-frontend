import { useEffect, useState } from 'react';
import { publico } from '../../services/estudio';
import { precioServicio, redondear } from '../../domain/cotizaciones';
import { formatearMonto } from '../../utils/formato';

/**
 * Ítems de la cotización: edición local con total en vivo; cada fila se guarda al salir del campo.
 * `onGuardar(item, servicio)` crea (con el servicio del catálogo, si viene de ahí) o actualiza; `onEliminar(item)` borra.
 */
export default function ItemsCotizacion({ cotizacion, items, setItems, soloLectura, onGuardar, onEliminar }) {
  const [servicios, setServicios] = useState([]);
  const [servicioId, setServicioId] = useState('');
  const m = (v) => formatearMonto(v, cotizacion.moneda);

  useEffect(() => {
    publico.servicios().then((r) => setServicios(r.servicios)).catch(() => setServicios([]));
  }, []);

  const cambiar = (idx, campo, valor) => setItems((lista) => lista.map((it, i) => (i === idx ? { ...it, [campo]: valor, sucio: true } : it)));

  const guardarFila = (idx) => {
    const it = items[idx];
    if (it.sucio) onGuardar(it);
  };

  const delArea = servicios.filter((s) => !cotizacion.areaId || s.areaId === cotizacion.areaId);
  const otros = servicios.filter((s) => cotizacion.areaId && s.areaId !== cotizacion.areaId);

  const agregarServicio = () => {
    const s = servicios.find((x) => String(x.id) === servicioId);
    if (!s) return;
    const item = { servicioId: s.id };
    if (s.moneda !== cotizacion.moneda) item.precioUnitario = 0;
    onGuardar(item, s);
    setServicioId('');
  };

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="tabla">
          <thead>
            <tr><th className="min-w-[260px]">Descripción</th><th className="w-24 text-right">Cant.</th><th className="w-40 text-right">Precio unit.</th><th className="w-32 text-right">Subtotal</th>{!soloLectura && <th className="w-10" />}</tr>
          </thead>
          <tbody>
            {items.map((it, idx) => {
              const sub = (Number(it.cantidad) || 0) * (Number(it.precioUnitario) || 0);
              return (
                <tr key={it.id ?? `nuevo-${idx}`}>
                  <td>
                    {soloLectura ? (
                      <><p className="font-medium">{it.descripcion}</p>{it.detalle && <p className="whitespace-pre-line text-xs text-secondary-500">{it.detalle}</p>}</>
                    ) : (
                      <>
                        <input aria-label="Descripción" className="input py-1.5 font-medium" value={it.descripcion} maxLength={300}
                          onChange={(e) => cambiar(idx, 'descripcion', e.target.value)} onBlur={() => guardarFila(idx)} />
                        <textarea aria-label="Detalle (incluye)" rows={2} className="input mt-1 py-1.5 text-xs" value={it.detalle || ''} maxLength={5000} placeholder="Qué incluye"
                          onChange={(e) => cambiar(idx, 'detalle', e.target.value)} onBlur={() => guardarFila(idx)} />
                      </>
                    )}
                  </td>
                  <td className="text-right">
                    {soloLectura ? it.cantidad : (
                      <input aria-label="Cantidad" type="number" min="0" step="any" className="input min-w-[4.5rem] px-2 py-1.5 text-right" value={it.cantidad}
                        onChange={(e) => cambiar(idx, 'cantidad', e.target.value)} onBlur={() => guardarFila(idx)} />
                    )}
                  </td>
                  <td className="text-right">
                    {soloLectura ? m(it.precioUnitario) : (
                      <input aria-label="Precio unitario" type="number" min="0" step={cotizacion.moneda === 'UF' ? '0.01' : '1'} className="input min-w-[8rem] px-2 py-1.5 text-right" value={it.precioUnitario}
                        onChange={(e) => cambiar(idx, 'precioUnitario', e.target.value)} onBlur={() => guardarFila(idx)} />
                    )}
                  </td>
                  <td className="whitespace-nowrap text-right font-medium">{m(redondear(sub, cotizacion.moneda))}</td>
                  {!soloLectura && (
                    <td>
                      <button type="button" className="rounded p-1.5 text-secondary-400 hover:bg-error-50 hover:text-error-600" aria-label={`Quitar ${it.descripcion}`} onClick={() => onEliminar(it)}>✕</button>
                    </td>
                  )}
                </tr>
              );
            })}
            {!items.length && <tr><td colSpan={5} className="py-6 text-center text-secondary-500">Agrega un servicio del catálogo o un ítem libre.</td></tr>}
          </tbody>
        </table>
      </div>

      {!soloLectura && (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <label htmlFor="agregar-servicio" className="sr-only">Servicio del catálogo</label>
          <select id="agregar-servicio" className="input sm:flex-1" value={servicioId} onChange={(e) => setServicioId(e.target.value)}>
            <option value="">Agregar desde el catálogo…</option>
            <optgroup label={cotizacion.areaNombre || 'Servicios'}>
              {delArea.map((s) => <option key={s.id} value={s.id}>{s.nombre} · {precioServicio(s, formatearMonto)}</option>)}
            </optgroup>
            {otros.length > 0 && (
              <optgroup label="Otras áreas">
                {otros.map((s) => <option key={s.id} value={s.id}>{s.nombre} · {precioServicio(s, formatearMonto)}</option>)}
              </optgroup>
            )}
          </select>
          <button type="button" className="btn-primary" disabled={!servicioId} onClick={agregarServicio}>Agregar</button>
          <button type="button" className="btn-secondary" onClick={() => onGuardar({ descripcion: 'Ítem', cantidad: 1, precioUnitario: 0 })}>Ítem libre</button>
        </div>
      )}
    </div>
  );
}
