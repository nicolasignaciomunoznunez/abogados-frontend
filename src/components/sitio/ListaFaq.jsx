import { Link } from 'react-router-dom';

// Acordeón nativo (<details>) con las FAQ públicas
export default function ListaFaq({ faqs }) {
  if (!faqs?.length) return <p className="text-sm text-secondary-500">Todavía no hay preguntas publicadas.</p>;
  return (
    <div className="divide-y divide-secondary-200 rounded-xl border border-secondary-200 bg-white">
      {faqs.map((f) => (
        <details key={f.id} className="group px-5 py-4">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-3 font-medium text-secondary-900">
            {f.pregunta}
            <span aria-hidden="true" className="text-secondary-400 group-open:rotate-45 transition-transform">+</span>
          </summary>
          <p className="mt-3 whitespace-pre-line text-sm text-secondary-700">{f.respuesta}</p>
          {f.servicioSugeridoId && (
            <Link to={`/cotizar?servicio=${f.servicioSugeridoId}`} className="mt-3 inline-block text-sm font-medium text-acento-700 hover:underline">
              Cotizar: {f.servicioSugerido} →
            </Link>
          )}
        </details>
      ))}
    </div>
  );
}
