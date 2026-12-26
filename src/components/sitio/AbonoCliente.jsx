import { useEffect, useState } from 'react';
import { publico } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import { irAWebpay, RESULTADOS_PAGO, TIPOS_PAGO } from '../../domain/pagos';
import { formatearMonto, formatearFechaHora } from '../../utils/formato';
import Spinner from '../ui/Spinner';

const AvisoPrueba = () => (
  <p className="mt-3 rounded-lg bg-warning-50 px-3 py-2 text-sm text-warning-800">Modo de prueba: este pago no cobra dinero real.</p>
);

// Primer abono de una cotización aprobada: pagar con Webpay, o el comprobante si ya está pagado.
// `resultado` viene en la URL al volver de Webpay (?pago=rechazado).
export default function AbonoCliente({ codigo, t, abono, resultado, onActualizar }) {
  const [yendo, setYendo] = useState(false);
  const [error, setError] = useState(null);

  // Si vuelve de Webpay con "atrás", el navegador puede restaurar la página con el botón bloqueado
  useEffect(() => {
    const restaurar = (e) => { if (e.persisted) setYendo(false); };
    window.addEventListener('pageshow', restaurar);
    return () => window.removeEventListener('pageshow', restaurar);
  }, []);

  if (!abono) return null;

  const pagar = async () => {
    setYendo(true);
    setError(null);
    try {
      irAWebpay(await publico.pagarAbono(codigo, t));
    } catch (err) {
      setError(mensajeError(err));
      setYendo(false);
      onActualizar?.();
    }
  };

  if (abono.estado === 'pagado') {
    const k = abono.comprobante;
    const filas = [
      ['Monto', formatearMonto(abono.monto)],
      ...(abono.moneda === 'UF' ? [['Equivale a', `${formatearMonto(abono.montoCotizado, 'UF')} (UF a ${formatearMonto(abono.valorUf)})`]] : []),
      ['Fecha', formatearFechaHora(k.pagadoAt)],
      ['Orden de compra', k.ordenCompra],
      ['Código de autorización', k.codigoAutorizacion],
      ['Tarjeta', `${TIPOS_PAGO[k.tipoPago] || 'Tarjeta'}${k.tarjeta ? ` terminada en ${k.tarjeta}` : ''}`],
      ...(k.cuotasTarjeta > 0 ? [['Cuotas', k.cuotasTarjeta]] : []),
    ];
    return (
      <section aria-labelledby="titulo-abono" className="card mt-6 p-5 sm:p-8">
        <h2 id="titulo-abono" className="font-heading text-xl font-semibold text-success-800">Recibimos tu abono</h2>
        <p className="mt-1 text-sm text-secondary-600">{abono.descripcion}. También te enviamos el comprobante por correo.</p>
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

  if (abono.estado === 'confirmando') {
    return (
      <section aria-labelledby="titulo-abono" className="card mt-6 p-5 sm:p-8">
        <h2 id="titulo-abono" className="font-heading text-xl font-semibold text-primary-900">Estamos confirmando tu pago</h2>
        <p className="mt-1 text-sm text-secondary-600">Webpay todavía no nos responde. No pagues de nuevo: te avisaremos por correo cuando quede confirmado.</p>
        <button type="button" className="btn-secondary mt-4" onClick={onActualizar}>Revisar de nuevo</button>
      </section>
    );
  }

  return (
    <section aria-labelledby="titulo-abono" className="card mt-6 p-5 sm:p-8">
      {RESULTADOS_PAGO[resultado] && <p role="alert" className="mb-4 rounded-lg bg-warning-50 px-4 py-3 text-sm text-warning-800">{RESULTADOS_PAGO[resultado]}</p>}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="titulo-abono" className="font-heading text-xl font-semibold text-primary-900">Primer abono</h2>
          <p className="mt-1 text-sm text-secondary-600">{abono.descripcion}</p>
          <p className="mt-2 text-2xl font-semibold text-primary-900">{abono.monto ? formatearMonto(abono.monto) : formatearMonto(abono.montoCotizado, abono.moneda)}</p>
          {abono.monto && abono.moneda === 'UF' && (
            <p className="text-xs text-secondary-500">{formatearMonto(abono.montoCotizado, 'UF')} al valor de hoy ({formatearMonto(abono.valorUf)})</p>
          )}
        </div>
        {abono.disponible && (
          <button type="button" className="btn-acento w-full sm:w-auto" onClick={pagar} disabled={yendo}>
            {yendo && <Spinner className="h-4 w-4" />}Pagar con Webpay
          </button>
        )}
      </div>
      {abono.disponible
        ? <p className="mt-3 text-xs text-secondary-500">Débito, crédito o prepago. Pagas en el sitio de Transbank; nosotros no vemos los datos de tu tarjeta.</p>
        : <p className="mt-3 text-sm text-secondary-600">Tu abogado te contactará para coordinar el pago.</p>}
      {abono.disponible && abono.esPrueba && <AvisoPrueba />}
      {error && <p role="alert" className="mt-3 text-sm text-error-600">{error}</p>}
    </section>
  );
}
