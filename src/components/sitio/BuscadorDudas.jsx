import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { publico } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import Spinner from '../ui/Spinner';

// "¿Tienes una duda?": la API devuelve las 3 FAQ que mejor calzan.
// Cada una con "¿Te sirvió?" y "Cotizar este servicio".
export default function BuscadorDudas({ area, oscuro = false }) {
  const campo = useRef(null);
  const [q, setQ] = useState('');
  const [estado, setEstado] = useState({ cargando: false, resultados: null, busquedaId: null, error: null, buscado: '' });
  const [votos, setVotos] = useState({});
  const [abierta, setAbierta] = useState(null);

  const buscar = async (e) => {
    e.preventDefault();
    const texto = q.trim();
    if (texto.length < 3) {
      campo.current?.focus();
      return;
    }
    setEstado((s) => ({ ...s, cargando: true, error: null }));
    try {
      const r = await publico.buscarFaq(texto, area);
      setEstado({ cargando: false, resultados: r.resultados, busquedaId: r.busquedaId, error: null, buscado: texto });
      setVotos({});
      setAbierta(r.resultados[0]?.id ?? null);
    } catch (err) {
      setEstado((s) => ({ ...s, cargando: false, error: mensajeError(err) }));
    }
  };

  const votar = async (id, util) => {
    setVotos((v) => ({ ...v, [id]: util }));
    try { await publico.feedbackFaq(id, util, estado.busquedaId); } catch { /* el voto no es crítico */ }
  };

  const enlaceCotizar = (r) => {
    const p = new URLSearchParams();
    if (r.servicioSugeridoId) p.set('servicio', r.servicioSugeridoId);
    if (estado.busquedaId) p.set('busqueda', estado.busquedaId);
    return `/cotizar?${p}`;
  };

  return (
    <div>
      <form onSubmit={buscar} role="search" className="flex gap-2">
        <label htmlFor="buscar-duda" className="sr-only">Escribe tu duda</label>
        <input
          id="buscar-duda"
          ref={campo}
          className="input min-w-0 flex-1 py-3 text-base"
          placeholder="Ej: pensión de alimentos"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          maxLength={200}
        />
        <button type="submit" className="btn-acento px-5 sm:px-6" disabled={estado.cargando}>
          {estado.cargando ? <Spinner className="h-4 w-4" /> : 'Buscar'}
        </button>
      </form>

      <div aria-live="polite">
        {estado.error && <p className={oscuro ? 'mt-3 text-sm text-error-200' : 'mt-3 text-sm text-error-600'}>{estado.error}</p>}
        {estado.resultados && estado.resultados.length === 0 && (
          <div className={oscuro ? 'mt-4 rounded-xl bg-white/10 p-4 text-primary-100' : 'mt-4 card p-4 text-secondary-700'}>
            <p>No encontramos una respuesta para "{estado.buscado}". Cuéntanos tu caso y un abogado te responde.</p>
            <Link to={`/cotizar?busqueda=${estado.busquedaId || ''}`} className="btn-acento mt-3">Escribir mi consulta</Link>
          </div>
        )}
        {estado.resultados?.length > 0 && (
          <ul className="mt-4 space-y-3 text-left">
            {estado.resultados.map((r) => (
              <li key={r.id} className="card overflow-hidden">
                <button
                  type="button"
                  className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left"
                  aria-expanded={abierta === r.id}
                  onClick={() => setAbierta(abierta === r.id ? null : r.id)}
                >
                  <span className="font-medium text-secondary-900">{r.pregunta}</span>
                  <span aria-hidden="true" className="text-secondary-400">{abierta === r.id ? '−' : '+'}</span>
                </button>
                {abierta === r.id && (
                  <div className="border-t border-secondary-100 px-4 py-3">
                    <p className="whitespace-pre-line text-sm text-secondary-700">{r.respuesta}</p>
                    {r.area && <p className="mt-2 text-xs text-secondary-500">{r.area}</p>}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {votos[r.id] === undefined ? (
                        <>
                          <span className="text-sm text-secondary-600">¿Te sirvió?</span>
                          <button type="button" className="btn-secondary min-h-0 px-3 py-1" onClick={() => votar(r.id, true)}>Sí</button>
                          <button type="button" className="btn-secondary min-h-0 px-3 py-1" onClick={() => votar(r.id, false)}>No</button>
                        </>
                      ) : (
                        <span className="text-sm text-secondary-600">¡Gracias por tu respuesta!</span>
                      )}
                      <Link to={enlaceCotizar(r)} className="btn-primary ml-auto min-h-0 px-3 py-1.5">
                        {r.servicioSugerido ? `Cotizar: ${r.servicioSugerido}` : 'Consultar mi caso'}
                      </Link>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
