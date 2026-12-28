import { Link } from 'react-router-dom';
import { clsx } from 'clsx';
import LineaDescuento from './LineaDescuento';
import { precioServicio } from '../../domain/cotizaciones';
import { cuantoFalta, fechaEnPalabras } from '../../domain/plazos';
import { formatearFecha, formatearMonto } from '../../utils/formato';
import BotonWhatsapp from './BotonWhatsapp';

function Seccion({ titulo, children }) {
  return (
    <section className="mt-10">
      <h2 className="font-heading text-2xl font-semibold text-primary-900">{titulo}</h2>
      {children}
    </section>
  );
}

// El plazo que manda, en grande: es lo primero que la persona necesita saber
function PlazoPrincipal({ plazo }) {
  // Pasada la fecha segura de quien reclamó en la Inspección, solo queda el tope
  const pasoLaSegura = plazo.dias < 0 && plazo.fechaMaxima;
  const vencido = plazo.dias < 0 && !pasoLaSegura;
  const urgente = pasoLaSegura || plazo.dias <= 15;
  return (
    <div className={clsx('mt-6 rounded-xl border p-5 sm:p-6', vencido ? 'border-secondary-300 bg-secondary-50' : urgente ? 'border-error-300 bg-error-50' : 'border-primary-200 bg-primary-50')}>
      <p className="text-sm font-medium text-secondary-700">{plazo.titulo}: {vencido ? 'el plazo habría vencido el' : 'tienes hasta el'}</p>
      <p className="mt-1 font-heading text-3xl font-semibold text-primary-900 sm:text-4xl">{fechaEnPalabras(pasoLaSegura ? plazo.fechaMaxima : plazo.fecha)}</p>
      <p className={clsx('mt-1 font-semibold', urgente ? 'text-error-700' : 'text-secondary-800')}>
        {pasoLaSegura ? 'Es el tope máximo. Tu plazo real puede ser menor: consulta hoy.' : `${cuantoFalta(plazo.dias).replace(/^v/, 'V')}`}
      </p>
      <p className="mt-3 text-sm text-secondary-700">{plazo.detalle}</p>
      {plazo.fechaMaxima && !pasoLaSegura && <p className="mt-2 text-sm text-secondary-700">En ningún caso después del {fechaEnPalabras(plazo.fechaMaxima)}.</p>}
    </div>
  );
}

export default function ResultadoDiagnostico({ resultado: r, haciaCotizar, onCorregir }) {
  const principal = r.plazos.find((p) => p.principal);
  const otros = r.plazos.filter((p) => !p.principal);
  const recomendado = r.precios.find((p) => p.recomendado);
  const enlace = (servicioId) => `/cotizar?area=laboral&origen=diagnostico-despido${servicioId ? `&servicio=${servicioId}` : ''}`;

  return (
    <div>
      <h1 className="font-heading text-3xl font-semibold text-primary-900 sm:text-4xl">{r.titulo}</h1>
      {principal && <PlazoPrincipal plazo={principal} />}
      <div className="mt-6 space-y-3 text-secondary-700">
        {r.orientacion.map((t) => <p key={t}>{t}</p>)}
      </div>

      {r.monto && (
        <Seccion titulo="Cuánto podrías reclamar">
          <p className="mt-3 font-heading text-3xl font-semibold text-primary-900"><span className="text-lg">Hasta </span>{formatearMonto(r.monto.maximo)}</p>
          <dl className="mt-3 divide-y divide-secondary-200 border-y border-secondary-200 text-sm">
            {r.monto.items.map((i) => (
              <div key={i.concepto} className="flex justify-between gap-4 py-2.5">
                <dt>{i.concepto}</dt><dd className="font-semibold tabular-nums">{formatearMonto(i.monto)}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-sm text-secondary-500">Es el máximo si un tribunal te da la razón en todo, no una promesa de resultado. No incluye sueldos ni vacaciones pendientes, y se resta lo que ya te hayan pagado.</p>
        </Seccion>
      )}

      {r.precios.length > 0 && (
        <Seccion titulo="Cuánto cuesta que te ayudemos">
          {r.rango && <p className="mt-2 text-secondary-700">Entre <strong>{formatearMonto(r.rango.desde)}</strong> y <strong>{formatearMonto(r.rango.hasta)}</strong>, según lo que necesites y lo que recuperes.</p>}
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {r.precios.map(({ servicio: s, estimado, recomendado: esRecomendado }) => (
              <li key={s.id} className={clsx('card flex flex-col p-5', esRecomendado && 'border-primary-600 ring-1 ring-primary-600')}>
                {esRecomendado && <p className="text-sm font-semibold text-primary-700">Recomendado para tu caso</p>}
                <h3 className="font-semibold text-secondary-900">{s.nombre}</h3>
                <p className="mt-1 text-xl font-semibold text-primary-900">{precioServicio(s, formatearMonto)}<LineaDescuento servicio={s} /></p>
                {['cuota_litis', 'mixto'].includes(s.tipoHonorario) && estimado !== null && (
                  <p className="text-sm text-secondary-600">Si recuperaras {formatearMonto(r.monto.maximo)}, serían {formatearMonto(estimado)} en total.</p>
                )}
                {s.incluye && <p className="mt-2 text-sm text-secondary-600">{s.incluye}</p>}
                {s.duracionEstimada && <p className="mt-2 text-sm text-secondary-500">Tiempo estimado: {s.duracionEstimada}</p>}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-secondary-500">Precios de referencia. El definitivo va en tu cotización, después de que un abogado revise el caso. Los tiempos son estimados: dependen del tribunal y de cada caso.</p>
        </Seccion>
      )}

      {otros.length > 0 && (
        <Seccion titulo={principal ? 'Otros plazos que te corren' : 'Plazos que te corren'}>
          <ul className="mt-3 divide-y divide-secondary-200 border-y border-secondary-200">
            {otros.map((p) => (
              <li key={p.clave} className="py-3">
                <div className="flex flex-wrap justify-between gap-x-4">
                  <p className="font-medium text-secondary-900">{p.titulo}</p>
                  <p className="text-sm text-secondary-700">{formatearFecha(p.fecha)}, {cuantoFalta(p.dias)}</p>
                </div>
                <p className="mt-1 text-sm text-secondary-600">{p.detalle}</p>
              </li>
            ))}
          </ul>
        </Seccion>
      )}

      <Seccion titulo="Documentos que conviene juntar">
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-secondary-700">
          {r.documentos.map((d) => <li key={d}>{d}</li>)}
        </ul>
        <p className="mt-2 text-sm text-secondary-500">Si te falta alguno, igual puedes escribirnos.</p>
      </Seccion>

      <div className="mt-10 rounded-xl bg-primary-900 p-6 text-white sm:p-8">
        <h2 className="font-heading text-2xl font-semibold">Que un abogado revise tu caso</h2>
        <p className="mt-2 text-primary-100">Tus respuestas ya van incluidas: solo faltan tus datos de contacto. Sin costo y sin compromiso.</p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Link to={enlace(recomendado?.servicio.id)} state={haciaCotizar} className="btn-acento px-6">Enviar mi caso</Link>
          <BotonWhatsapp />
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <button type="button" className="btn-secondary" onClick={onCorregir}>Corregir mis respuestas</button>
      </div>
      <p className="mt-6 text-sm text-secondary-500">
        Orientación automática según lo que respondiste. No reemplaza la opinión de un abogado: confirma las fechas antes de dejar pasar un plazo. Fuentes:{' '}
        <a className="underline hover:text-primary-700" href="https://dt.gob.cl/portal/1628/w3-article-60507.html" target="_blank" rel="noreferrer">Dirección del Trabajo, plazo para demandar</a>,{' '}
        <a className="underline hover:text-primary-700" href="https://www.suseso.gob.cl/612/w3-propertyvalue-69859.html" target="_blank" rel="noreferrer">Código del Trabajo, artículo 168</a>.
      </p>
    </div>
  );
}
