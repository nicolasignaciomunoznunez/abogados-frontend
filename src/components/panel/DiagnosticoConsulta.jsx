import { formatearFecha, formatearMonto } from '../../utils/formato';

const enTexto = ({ tipo, respuesta }) => {
  if (respuesta === null || respuesta === '') return 'No respondió';
  if (tipo === 'fecha') return formatearFecha(respuesta);
  return tipo === 'monto' ? formatearMonto(respuesta) : respuesta;
};

// Lo que el cliente respondió en el diagnóstico en línea y lo que la web le mostró
export default function DiagnosticoConsulta({ diagnostico }) {
  const { respuestas, resultado: r } = diagnostico;
  return (
    <article className="card p-4 text-sm">
      <h2 className="font-semibold text-secondary-900">Diagnóstico en línea</h2>
      <dl className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {respuestas.map((p) => (
          <div key={p.pregunta}><dt className="text-secondary-500">{p.pregunta}</dt><dd className="text-secondary-900">{enTexto(p)}</dd></div>
        ))}
      </dl>
      <div className="mt-4 border-t border-secondary-200 pt-3 text-secondary-700">
        <p><span className="text-secondary-500">La web le dijo: </span>{r.titulo}.</p>
        {r.monto && <p className="mt-1"><span className="text-secondary-500">Monto máximo estimado: </span>{formatearMonto(r.monto.maximo)}</p>}
        {r.rango && <p className="mt-1"><span className="text-secondary-500">Honorarios que vio: </span>{formatearMonto(r.rango.desde)} a {formatearMonto(r.rango.hasta)}</p>}
        <p className="mt-1"><span className="text-secondary-500">Documentos que le pedimos: </span>{r.documentos.join('; ')}.</p>
      </div>
    </article>
  );
}
