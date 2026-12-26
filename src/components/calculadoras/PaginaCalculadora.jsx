import { Link } from 'react-router-dom';
import { useSeo } from '../../hooks/useSeo';
import ListaFaq from '../sitio/ListaFaq';

// Estructura común: formulario, resultado con "Cotizar este caso", explicación, dudas y fuentes
export default function PaginaCalculadora({ ruta, titulo, bajada, formulario, resultado, children, preguntas, fuentes }) {
  useSeo(ruta);
  return (
    <div className="contenedor py-12">
      <Link to="/calculadoras" className="text-sm text-secondary-500 hover:text-primary-700">← Todas las calculadoras</Link>
      <h1 className="mt-2 font-heading text-4xl font-semibold text-primary-900">{titulo}</h1>
      <p className="mt-2 max-w-3xl text-secondary-600">{bajada}</p>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
        <form className="card space-y-5 p-5 sm:p-6" onSubmit={(e) => e.preventDefault()} noValidate>
          {formulario}
          <p className="text-xs text-secondary-500">El cálculo se hace en tu navegador: no guardamos lo que escribes.</p>
        </form>
        <section aria-label="Resultado" aria-live="polite" className="card p-5 sm:p-6 lg:sticky lg:top-20">{resultado}</section>
      </div>

      <div className="mt-14 max-w-3xl space-y-4 text-secondary-700">{children}</div>

      <h2 className="mt-12 font-heading text-2xl font-semibold text-primary-900">Preguntas frecuentes</h2>
      <div className="mt-4 max-w-3xl"><ListaFaq faqs={preguntas.map((p, id) => ({ id, ...p }))} /></div>

      <p className="mt-8 max-w-3xl text-xs text-secondary-500">
        Cálculo referencial, no constituye asesoría legal. Fuentes:{' '}
        {fuentes.map((f, i) => (
          <span key={f.url}>{i > 0 && ', '}<a href={f.url} target="_blank" rel="noreferrer" className="underline hover:text-primary-700">{f.nombre}</a></span>
        ))}.
      </p>
    </div>
  );
}

export function BotonCotizar({ area, origen, descripcion }) {
  return (
    <>
      <Link to={`/cotizar?area=${area}&origen=${origen}`} state={{ descripcion }} className="btn-acento mt-6 w-full">Cotizar este caso</Link>
      <p className="mt-2 text-center text-xs text-secondary-500">Sin costo. Tu cálculo queda escrito en el formulario y lo puedes editar.</p>
    </>
  );
}

export function Avisos({ avisos }) {
  if (!avisos.length) return null;
  return (
    <ul className="mt-4 space-y-2">
      {avisos.map((a) => <li key={a} className="rounded-lg bg-warning-50 px-4 py-3 text-sm text-warning-800">{a}</li>)}
    </ul>
  );
}
