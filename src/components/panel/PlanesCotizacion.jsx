import { useEffect, useState } from 'react';
import { clsx } from 'clsx';
import {
  FORMAS_PAGO, MAX_PLANES, calcularTotales, cuotasAFormulario, incluyeParaCotizar, planAFormulario, planParaGuardar, planVacio, precioHonorarios, precioVigente,
} from '../../domain/cotizaciones';
import { formatearMonto } from '../../utils/formato';
import Campo from '../ui/Campo';
import CuotasCotizacion from './CuotasCotizacion';
import ItemsCotizacion from './ItemsCotizacion';

/**
 * Planes entre los que elige el cliente: una pestaña por plan, con sus ítems y forma de pago.
 * Los cambios quedan aquí hasta "Guardar planes". `onGuardar(planes)` devuelve null si no se guardó;
 * `onPendiente(bool)` avisa que hay cambios sin guardar. Montar con key={cotizacion.id}.
 */
export default function PlanesCotizacion({ cotizacion, moneda, soloLectura, ocupado, onGuardar, onQuitar, onPendiente }) {
  const [planes, setPlanes] = useState(() => cotizacion.planes.map(planAFormulario));
  const [actual, setActual] = useState(0);
  const [pendiente, setPendiente] = useState(false);

  // Guardar otro campo de la cotización la recarga: no debe borrar lo que se está editando aquí
  useEffect(() => {
    if (!pendiente) setPlanes(cotizacion.planes.map(planAFormulario));
  }, [cotizacion.planes, pendiente]);
  useEffect(() => { onPendiente(pendiente); }, [pendiente, onPendiente]);

  const indice = Math.min(actual, planes.length - 1);
  const plan = planes[indice];
  const m = (v) => formatearMonto(v, moneda);
  const totalesDe = (p) => calcularTotales(p.items, p.descuento, moneda);
  const { subtotal, total } = totalesDe(plan);

  const editar = (cambio) => { setPendiente(true); setPlanes(cambio); };
  const cambiar = (datos) => editar((lista) => lista.map((p, i) => (i === indice ? { ...p, ...datos } : p)));
  const setItems = (cambio) => editar((lista) => lista.map((p, i) => (i === indice ? { ...p, items: cambio(p.items) } : p)));

  const agregarItem = (item, servicio) => {
    if (plan.items.includes(item)) return; // fila ya existente: se guarda con todo el plan
    setItems((items) => [...items, {
      cantidad: 1,
      ...(servicio ? {
        descripcion: servicio.nombre,
        detalle: incluyeParaCotizar(servicio),
        precioUnitario: servicio.moneda === moneda ? precioVigente(servicio) ?? 0 : 0,
      } : {}),
      ...item,
    }]);
  };

  const recomendar = (marcado) => editar((lista) => lista.map((p, i) => ({ ...p, recomendado: marcado && i === indice })));
  const agregarPlan = () => { editar((lista) => [...lista, planVacio(`Plan ${lista.length + 1}`)]); setActual(planes.length); };
  const quitarPlan = () => { editar((lista) => lista.filter((_, i) => i !== indice)); setActual(Math.max(0, indice - 1)); };
  const guardar = async () => { if (await onGuardar(planes.map(planParaGuardar))) setPendiente(false); };

  const usaCuotas = ['cuotas', 'mixto'].includes(plan.formaPago);
  const usaLitis = ['cuota_litis', 'mixto'].includes(plan.formaPago);

  return (
    <section className="card p-5" aria-labelledby="titulo-planes">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="titulo-planes" className="font-semibold text-secondary-900">Planes para elegir</h2>
        {!soloLectura && <button type="button" className="btn-ghost" onClick={onQuitar} disabled={ocupado}>Volver a un solo precio</button>}
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {planes.map((p, i) => (
          <button key={i} type="button" aria-pressed={i === indice} onClick={() => setActual(i)}
            className={clsx('rounded-lg border px-3 py-2 text-left', i === indice ? 'border-primary-600 bg-primary-50' : 'border-secondary-200 hover:border-primary-400')}>
            <span className="block truncate text-sm font-semibold text-secondary-900">{p.nombre || `Plan ${i + 1}`}</span>
            <span className="block text-sm text-secondary-600">{precioHonorarios({ ...p, total: totalesDe(p).total }, formatearMonto, moneda)}</span>
            {p.recomendado && <span className="text-xs font-medium text-acento-800">Recomendado</span>}
          </button>
        ))}
        {!soloLectura && planes.length < MAX_PLANES && (
          <button type="button" className="rounded-lg border border-dashed border-secondary-300 px-3 py-2 text-sm text-secondary-600 hover:border-primary-400" onClick={agregarPlan}>+ Agregar plan</button>
        )}
      </div>

      <fieldset disabled={soloLectura} className="mt-5 grid gap-4 sm:grid-cols-2">
        <Campo id="plan-nombre" etiqueta="Nombre del plan">
          <input id="plan-nombre" className="input" value={plan.nombre} maxLength={60} onChange={(e) => cambiar({ nombre: e.target.value })} />
        </Campo>
        <Campo id="plan-descripcion" etiqueta="Para quién conviene" opcional>
          <input id="plan-descripcion" className="input" value={plan.descripcion} maxLength={500} placeholder="Una frase que ayude a elegir" onChange={(e) => cambiar({ descripcion: e.target.value })} />
        </Campo>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" checked={plan.recomendado} onChange={(e) => recomendar(e.target.checked)} />
          Recomendar este plan. Aparece marcado y elegido de entrada en el link del cliente.
        </label>
      </fieldset>

      <div className="mt-5">
        <ItemsCotizacion cotizacion={{ ...cotizacion, moneda }} items={plan.items} setItems={setItems} soloLectura={soloLectura}
          onGuardar={agregarItem} onEliminar={(it) => setItems((items) => items.filter((x) => x !== it))} />
      </div>
      <div className="mt-4 flex flex-col items-end gap-1 text-sm">
        <p>Subtotal: <span className="inline-block w-32 text-right">{m(subtotal)}</span></p>
        <p className="flex items-center gap-2">
          <label htmlFor="plan-descuento">Descuento:</label>
          <input id="plan-descuento" type="number" min="0" className="input w-32 py-1 text-right" value={plan.descuento} disabled={soloLectura} onChange={(e) => cambiar({ descuento: e.target.value })} />
        </p>
        <p className="text-lg font-semibold text-primary-900">Total: <span className="inline-block w-32 text-right">{m(total)}</span></p>
      </div>

      <fieldset disabled={soloLectura} className="mt-4 grid gap-4 sm:grid-cols-3">
        <Campo id="plan-formaPago" etiqueta="Forma de pago">
          <select id="plan-formaPago" className="input" value={plan.formaPago} onChange={(e) => cambiar({ formaPago: e.target.value })}>
            {Object.entries(FORMAS_PAGO).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </Campo>
        {usaLitis && (
          <Campo id="plan-litis" etiqueta="% cuota litis">
            <input id="plan-litis" type="number" min="0" max="100" step="0.5" className="input" value={plan.porcentajeLitis} onChange={(e) => cambiar({ porcentajeLitis: e.target.value })} />
          </Campo>
        )}
      </fieldset>
      {usaCuotas && (
        <div className="mt-4">
          <CuotasCotizacion cuotas={cuotasAFormulario(plan.cuotas)} setCuotas={(cuotas) => cambiar({ cuotas })} total={total} moneda={moneda} soloLectura={soloLectura} />
        </div>
      )}

      {!soloLectura && (
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-secondary-200 pt-4">
          <button type="button" className="btn-primary" onClick={guardar} disabled={ocupado || !pendiente}>Guardar planes</button>
          {pendiente && <span className="text-sm text-warning-800">Hay cambios sin guardar.</span>}
          {planes.length > 1 && <button type="button" className="btn-ghost ml-auto text-error-700" onClick={quitarPlan}>Quitar este plan</button>}
        </div>
      )}
    </section>
  );
}
