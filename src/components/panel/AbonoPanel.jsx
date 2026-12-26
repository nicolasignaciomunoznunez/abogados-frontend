import { formatearMonto, formatearFechaHora } from '../../utils/formato';
import { TIPOS_PAGO } from '../../domain/pagos';
import { Insignia } from '../ui/Basicos';

const ESTADOS = {
  pendiente: { etiqueta: 'Pendiente', clase: 'bg-warning-100 text-warning-800' },
  confirmando: { etiqueta: 'Confirmando', clase: 'bg-primary-100 text-primary-800' },
  pagado: { etiqueta: 'Pagado', clase: 'bg-success-100 text-success-800' },
};

// Estado del primer abono en el detalle de una cotización aprobada
export default function AbonoPanel({ abono }) {
  const k = abono.comprobante;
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
      {abono.esPrueba && <p className="mt-2 rounded bg-warning-50 px-2 py-1 text-xs text-warning-800">Webpay en modo de prueba: no cobra dinero real.</p>}
    </section>
  );
}
