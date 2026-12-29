import { ESTADOS_CASO, TIPOS_FECHA, esLink, fechaLarga, separarFechas } from '../domain/casos';
import { formatearBytes, formatearFecha } from '../utils/formato';
import ComprobanteAbono from './ComprobanteAbono';
import { Insignia } from './ui/Basicos';

function Fecha({ f }) {
  return (
    <li className="card p-4">
      <p className="text-xs font-medium text-acento-700">{TIPOS_FECHA[f.tipo]}</p>
      <p className="font-semibold text-secondary-900">{f.titulo}</p>
      <p className="text-sm text-secondary-700">{fechaLarga(f.fecha)}{f.hora ? `, ${f.hora} h` : ''}</p>
      {f.lugar && (
        <p className="mt-1 break-words text-sm text-secondary-600">
          {esLink(f.lugar) ? <a href={f.lugar} target="_blank" rel="noreferrer" className="text-primary-700 underline">{f.lugar}</a> : f.lugar}
        </p>
      )}
      {f.detalle && <p className="mt-2 whitespace-pre-line text-sm text-secondary-600">{f.detalle}</p>}
    </li>
  );
}

// Lo que ve el cliente de su caso, igual por link que con cuenta. onDescargar(documento) baja el archivo.
export default function PortalCaso({ datos, onDescargar }) {
  const { caso: c, avances, documentos, fechas, abono } = datos;
  const { proximas, pasadas } = separarFechas(fechas);
  const estado = ESTADOS_CASO[c.estado];

  return (
    <>
      <p className="text-sm text-secondary-500">Caso {c.codigo}</p>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="font-heading text-3xl font-semibold text-primary-900">{c.titulo}</h1>
        <Insignia clase={estado?.clase}>{estado?.etiqueta}</Insignia>
      </div>
      <dl className="mt-4 flex flex-wrap gap-x-10 gap-y-3 text-sm">
        <div><dt className="text-secondary-500">Abogado</dt><dd>{c.abogado}</dd></div>
        {c.area && <div><dt className="text-secondary-500">Área</dt><dd>{c.area}</dd></div>}
        {c.tribunal && <div><dt className="text-secondary-500">Tribunal</dt><dd>{c.tribunal}</dd></div>}
        {c.rolCausa && <div><dt className="text-secondary-500">Rol</dt><dd>{c.rolCausa}</dd></div>}
      </dl>

      {abono && <ComprobanteAbono abono={abono} />}

      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        <div className="space-y-8 lg:order-2 lg:col-span-2">
          <section>
            <h2 className="font-heading text-xl font-semibold text-primary-900">Próximas fechas</h2>
            {proximas.length
              ? <ul className="mt-4 space-y-3">{proximas.map((f) => <Fecha key={f.id} f={f} />)}</ul>
              : <p className="mt-2 text-sm text-secondary-500">No hay fechas programadas por ahora.</p>}
            {pasadas.length > 0 && (
              <details className="mt-4 text-sm">
                <summary className="cursor-pointer py-2 text-secondary-600">Fechas anteriores ({pasadas.length})</summary>
                <ul className="mt-2 space-y-3">{pasadas.map((f) => <Fecha key={f.id} f={f} />)}</ul>
              </details>
            )}
          </section>
          <section>
            <h2 className="font-heading text-xl font-semibold text-primary-900">Documentos</h2>
            {documentos.length ? (
              <ul className="mt-4 divide-y divide-secondary-100 overflow-hidden card">
                {documentos.map((d) => (
                  <li key={d.id}>
                    <button type="button" onClick={() => onDescargar(d)} aria-label={`Descargar ${d.nombreOriginal}`} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm hover:bg-secondary-50">
                      <span className="min-w-0">
                        <span className="block break-words font-medium text-primary-700">{d.nombreOriginal}</span>
                        <span className="text-xs text-secondary-500">{formatearFecha(d.createdAt)} · {formatearBytes(d.tamanoBytes)}</span>
                      </span>
                      <span aria-hidden="true" className="text-xs font-medium text-secondary-500">Descargar</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-2 text-sm text-secondary-500">Aún no hay documentos.</p>}
          </section>
        </div>

        <section className="lg:col-span-3">
          <h2 className="font-heading text-xl font-semibold text-primary-900">Avances</h2>
          {avances.length ? (
            <ol className="mt-4 space-y-6 border-l-2 border-primary-100 pl-5">
              {avances.map((a) => (
                <li key={a.id}>
                  <p className="text-xs text-secondary-500">{formatearFecha(a.fecha)}</p>
                  <p className="font-semibold text-secondary-900">{a.titulo}</p>
                  {a.detalle && <p className="mt-1 whitespace-pre-line text-sm text-secondary-700">{a.detalle}</p>}
                </li>
              ))}
            </ol>
          ) : <p className="mt-2 text-sm text-secondary-500">Aún no hay avances.</p>}
        </section>
      </div>
    </>
  );
}
