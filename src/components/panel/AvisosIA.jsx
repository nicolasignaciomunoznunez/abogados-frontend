// Lo que el abogado debe revisar de una sugerencia de la IA y el texto exacto que se le envió
export default function AvisosIA({ revisar = [], enviado }) {
  return (
    <div className="rounded-lg border border-warning-200 bg-warning-50 px-4 py-3 text-sm text-warning-900">
      <p className="font-semibold">Sugerencia de la IA: revísala antes de enviar</p>
      {revisar.length > 0 && (
        <ul className="mt-1 list-disc space-y-0.5 pl-5">
          {revisar.map((r, i) => <li key={i}>{r}</li>)}
        </ul>
      )}
      {enviado && (
        <details className="mt-2 text-xs text-secondary-600">
          <summary className="cursor-pointer">Ver qué texto del cliente recibió la IA</summary>
          <p className="mt-1">Sin adjuntos, notas internas ni datos de contacto. Los nombres y números detectados se reemplazan por marcas.</p>
          <div className="mt-1 max-h-48 space-y-2 overflow-y-auto whitespace-pre-line rounded bg-white p-2">
            <p>{enviado.consulta}</p>
            {enviado.conversacion.map((m, i) => <p key={i}><strong>{m.autor === 'cliente' ? 'Cliente' : 'Estudio'}:</strong> {m.texto}</p>)}
            {enviado.indicacionesDelAbogado && <p><strong>Tus indicaciones:</strong> {enviado.indicacionesDelAbogado}</p>}
          </div>
        </details>
      )}
    </div>
  );
}
