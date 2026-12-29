import { FORMAS_PAGO, precioHonorarios } from '../domain/cotizaciones';
import { formatearMonto, formatearFecha } from '../utils/formato';

const Pagado = ({ children }) => <span className="ml-2 whitespace-nowrap rounded-full bg-success-100 px-2 py-0.5 text-xs font-medium text-success-800">{children}</span>;

// Detalle de una cotización tal como la ve el cliente (ítems, totales, forma de pago y condiciones)
export default function ResumenCotizacion({ cotizacion: c }) {
  const m = (v) => formatearMonto(v, c.moneda);
  // En cuota litis pura no hay monto fijo: un "Total $0" confunde
  const soloLitis = c.formaPago === 'cuota_litis' && !(Number(c.total) > 0);
  const total = soloLitis ? precioHonorarios(c, formatearMonto) : m(c.total);
  // Lo pagado en línea: una cuota, o el total si no hay cuotas (cuotaNumero null)
  const pagado = c.abono?.estado === 'pagado' ? c.abono : null;
  return (
    <div className="space-y-6">
      {c.descripcionCaso && (
        <section>
          <h2 className="font-semibold text-secondary-900">Tu caso</h2>
          <p className="mt-1 whitespace-pre-line text-sm text-secondary-700">{c.descripcionCaso}</p>
        </section>
      )}

      {/* Móvil: lista; desde sm: tabla */}
      <section className="sm:hidden">
        <ul className="divide-y divide-secondary-100">
          {c.items.map((i, n) => (
            <li key={i.id ?? n} className="py-3">
              <div className="flex justify-between gap-3">
                <p className="font-medium text-secondary-900">{i.descripcion}</p>
                <p className="whitespace-nowrap font-medium">{m(i.subtotal)}</p>
              </div>
              {Number(i.cantidad) !== 1 && <p className="text-xs text-secondary-500">{Number(i.cantidad).toLocaleString('es-CL')} × {m(i.precioUnitario)}</p>}
              {i.detalle && <p className="mt-1 whitespace-pre-line text-xs text-secondary-500">{i.detalle}</p>}
            </li>
          ))}
        </ul>
        <dl className="space-y-1 border-t border-secondary-200 pt-3 text-sm">
          {!soloLitis && <div className="flex justify-between"><dt className="text-secondary-500">Subtotal</dt><dd>{m(c.subtotal)}</dd></div>}
          {Number(c.descuento) > 0 && <div className="flex justify-between"><dt className="text-secondary-500">Descuento</dt><dd>−{m(c.descuento)}</dd></div>}
          <div className="flex justify-between font-semibold"><dt>Total honorarios</dt><dd className="text-lg text-primary-900">{total}</dd></div>
          {Number(c.retencion) > 0 && <div className="flex justify-between text-xs text-secondary-500"><dt>Incluye retención de impuesto</dt><dd>{m(c.retencion)}</dd></div>}
        </dl>
      </section>

      <section className="hidden overflow-x-auto sm:block">
        <table className="tabla">
          <thead>
            <tr><th>Servicio</th><th className="text-right">Cant.</th><th className="text-right">Precio</th><th className="text-right">Subtotal</th></tr>
          </thead>
          <tbody>
            {c.items.map((i, n) => (
              <tr key={i.id ?? n}>
                <td>
                  <p className="font-medium text-secondary-900">{i.descripcion}</p>
                  {i.detalle && <p className="mt-0.5 whitespace-pre-line text-xs text-secondary-500">{i.detalle}</p>}
                </td>
                <td className="text-right">{Number(i.cantidad).toLocaleString('es-CL')}</td>
                <td className="whitespace-nowrap text-right">{m(i.precioUnitario)}</td>
                <td className="whitespace-nowrap text-right">{m(i.subtotal)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="text-sm">
            {!soloLitis && <tr><td colSpan={3} className="text-right text-secondary-500">Subtotal</td><td className="text-right">{m(c.subtotal)}</td></tr>}
            {Number(c.descuento) > 0 && <tr><td colSpan={3} className="text-right text-secondary-500">Descuento</td><td className="text-right">−{m(c.descuento)}</td></tr>}
            <tr><td colSpan={3} className="text-right font-semibold">Total honorarios</td><td className="whitespace-nowrap text-right text-lg font-semibold text-primary-900">{total}</td></tr>
            {Number(c.retencion) > 0 && <tr><td colSpan={3} className="text-right text-xs text-secondary-500">Incluye retención de impuesto</td><td className="text-right text-xs text-secondary-500">{m(c.retencion)}</td></tr>}
          </tfoot>
        </table>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div>
          <h2 className="font-semibold text-secondary-900">Forma de pago</h2>
          <p className="mt-1 text-sm text-secondary-700">
            {FORMAS_PAGO[c.formaPago]}
            {['cuota_litis', 'mixto'].includes(c.formaPago) && c.porcentajeLitis != null && `: ${c.porcentajeLitis}% de lo obtenido`}
            {pagado && pagado.cuotaNumero == null && <Pagado>Pagado</Pagado>}
          </p>
          {c.cuotas?.length > 0 && (
            <ul className="mt-2 space-y-1 text-sm text-secondary-700">
              {c.cuotas.map((q, i) => (
                <li key={q.id ?? i} className="flex justify-between gap-3">
                  <span>{q.descripcion || `Cuota ${i + 1}`}{q.fechaEstimada ? ` (${formatearFecha(q.fechaEstimada)})` : ''}{pagado && pagado.cuotaNumero === q.numero && <Pagado>Pagada</Pagado>}</span>
                  <span>{m(q.monto)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        {c.gastosNoIncluidos && (
          <div>
            <h2 className="font-semibold text-secondary-900">Gastos no incluidos</h2>
            <p className="mt-1 whitespace-pre-line text-sm text-secondary-700">{c.gastosNoIncluidos}</p>
          </div>
        )}
      </section>

      {c.condiciones && (
        <section>
          <h2 className="font-semibold text-secondary-900">Condiciones</h2>
          <p className="mt-1 whitespace-pre-line text-sm text-secondary-600">{c.condiciones}</p>
        </section>
      )}
    </div>
  );
}
