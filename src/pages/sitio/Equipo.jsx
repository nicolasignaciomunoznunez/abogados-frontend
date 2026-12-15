import { publico } from '../../services/estudio';
import { useCarga } from '../../hooks/useCarga';
import { Cargando, ErrorCarga } from '../../components/ui/Basicos';

const iniciales = (n = '') => n.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

export default function Equipo() {
  const { datos, cargando, error, recargar } = useCarga(() => publico.equipo());
  return (
    <div className="contenedor py-12">
      <h1 className="font-heading text-4xl font-semibold text-primary-900">Nuestro equipo</h1>
      {cargando ? <Cargando /> : error ? <ErrorCarga mensaje={error} onReintentar={recargar} /> : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {datos.equipo.map((p) => (
            <article key={p.id} className="card p-6">
              {p.fotoUrl ? (
                <img src={p.fotoUrl} alt="" className="h-20 w-20 rounded-full object-cover" />
              ) : (
                <span aria-hidden="true" className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-100 font-heading text-2xl text-primary-800">{iniciales(p.nombre)}</span>
              )}
              <h2 className="mt-4 font-heading text-xl font-semibold text-primary-900">{p.nombre}</h2>
              {p.cargo && <p className="text-sm text-acento-700">{p.cargo}</p>}
              {p.bio && <p className="mt-3 text-sm text-secondary-600">{p.bio}</p>}
              {p.areas?.length > 0 && <p className="mt-3 text-xs text-secondary-500">{p.areas.join(' · ')}</p>}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
