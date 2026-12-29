import { formatearMonto, formatearFecha, formatearFechaHora } from '../../utils/formato';
import { TIPOS_PAGO } from '../../domain/pagos';
import { Insignia } from '../ui/Basicos';

const ESTADOS = {
  pendiente: { etiqueta: 'Pendiente', clase: 'bg-warning-100 text-warning-800' },
  confirmando: { etiqueta: 'Confirmando', clase: 'bg-primary-100 text-primary-800' },
  pagado: { etiqueta: 'Pagado', clase: 'bg-success-100 text-success-800' },
};

// Pagos en el detalle de una cotización aprobada: el primer abono y las transferencias anotadas.
// `onRegistrar` y `onQuitar` solo vienen si el usuario puede hacerlo (admin).
export default function AbonoPanel({ abono, cuotasPagadas = [], onRegistrar, onQuitar }) {
  const k = abono.medio === 'transferencia' ? null : abono.comprobante;
  const transferencias = cuotasPagadas.filter((q) => q.medio === 'transferencia');
  return (
    <section className="card p-4 text-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold text-secondary-900">Primer abono</h2>
        <Insignia clase={ESTADOS[abono.estado].clase}>{ESTADOS[abono.estado].etiqueta}</Insignia>
      </div>
      <p className="mt-2 text-lg font-semibold">{abono.monto ? formatearMonto(abono.monto) : formatearMonto(abono.montoCotizado, abono.moneda)}</p>
      <p className="text-xs text-secondary-500">{abono.descripcion}{abono.moneda === 'UF' && abono.monto ? ` · ${formatearMonto(abono.montoCotizado, 'UF')}` : ''}</p>
      {k && (
        <p className="mt-2 text-xs text-secondary-600">
          {formatearFechaHora(k.pagadoAt)} · {TIPOS_PAGO[k.tipoPago] || 'Tarjeta'}{k.tarjeta ? ` ·· ${k.tarjeta}` : ''}<br />
          Autorización {k.codigoAutorizacion} · {k.ordenCompra}
        </p>
      )}
      {abono.estado === 'pendiente' && !abono.disponible && (
        <p className="mt-2 text-xs text-secondary-600">
          {abono.moneda === 'UF' && !abono.valorUf ? 'Para cobrarlo en línea, un admin debe anotar el valor de la UF de hoy en Catálogo → Ajustes.' : 'El pago en línea está apagado: coordina el pago con el cliente.'}
        </p>
      )}
      {transferencias.length > 0 && (
        <div className="mt-3 border-t border-secondary-100 pt-3">
          <h3 className="text-xs font-semibold text-secondary-700">Transferencias recibidas</h3>
          <ul className="mt-2 space-y-2">
            {transferencias.map((q) => (
              <li key={q.transferenciaId} className="flex items-start justify-between gap-2 text-xs text-secondary-600">
                <span className="min-w-0 break-words">
                  <span className="font-medium text-secondary-900">{q.cuotaNumero ? `Cuota ${q.cuotaNumero}` : 'Total'}: {formatearMonto(q.monto)}</span> · {formatearFecha(q.fecha)}
                  {q.nota && <><br />{q.nota}</>}
                  {q.registradoPor && <><br />La registró {q.registradoPor}</>}
                </span>
                {onQuitar && <button type="button" className="text-error-700 hover:underline" aria-label={`Quitar transferencia de ${q.cuotaNumero ? `la cuota ${q.cuotaNumero}` : 'el total'}`} onClick={() => onQuitar(q)}>Quitar</button>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {onRegistrar && <button type="button" className="btn-secondary mt-3 w-full" onClick={onRegistrar}>Registrar transferencia</button>}
      {abono.esPrueba && <p className="mt-2 rounded bg-warning-50 px-2 py-1 text-xs text-warning-800">Webpay en modo de prueba: no cobra dinero real.</p>}
    </section>
  );
}
