import { TIPOS_PAGO } from '../domain/pagos';
import { formatearMonto, formatearFecha, formatearFechaHora } from '../utils/formato';

export const AvisoPrueba = () => (
  <p className="mt-3 rounded-lg bg-warning-50 px-3 py-2 text-sm text-warning-800">Modo de prueba: este pago no cobra dinero real.</p>
);

// Comprobante del primer abono ya pagado, con Webpay o por transferencia: en la cotización, en Mi cuenta y en el portal del caso
export default function ComprobanteAbono({ abono }) {
  const k = abono.comprobante;
  const transferencia = abono.medio === 'transferencia';
  const filas = [
    ['Monto', formatearMonto(abono.monto)],
    ...(abono.moneda === 'UF' ? [['Equivale a', `${formatearMonto(abono.montoCotizado, 'UF')}${abono.valorUf ? ` (UF a ${formatearMonto(abono.valorUf)})` : ''}`]] : []),
    ...(transferencia ? [['Fecha', formatearFecha(k.fecha)], ['Medio de pago', 'Transferencia']] : [
      ['Fecha', formatearFechaHora(k.pagadoAt)],
      ['Orden de compra', k.ordenCompra],
      ['Código de autorización', k.codigoAutorizacion],
      ['Tarjeta', `${TIPOS_PAGO[k.tipoPago] || 'Tarjeta'}${k.tarjeta ? ` terminada en ${k.tarjeta}` : ''}`],
      ...(k.cuotasTarjeta > 0 ? [['Cuotas', k.cuotasTarjeta]] : []),
    ]),
  ];
  return (
    <section aria-labelledby="titulo-abono" className="card mt-6 p-5 sm:p-8">
      <h2 id="titulo-abono" className="font-heading text-xl font-semibold text-success-800">Recibimos tu abono</h2>
      <p className="mt-1 text-sm text-secondary-600">{abono.descripcion}.{!transferencia && ' También te enviamos el comprobante por correo.'}</p>
      <dl className="mt-4 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
        {filas.map(([nombre, valor]) => (
          <div key={nombre} className="flex justify-between gap-3 border-b border-secondary-100 pb-2">
            <dt className="text-secondary-500">{nombre}</dt><dd className="break-all text-right font-medium">{valor}</dd>
          </div>
        ))}
      </dl>
      {abono.esPrueba && <AvisoPrueba />}
    </section>
  );
}
