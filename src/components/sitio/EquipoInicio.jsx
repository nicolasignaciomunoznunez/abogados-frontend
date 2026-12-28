import { clsx } from 'clsx';
import { Link } from 'react-router-dom';
import { useCarga } from '../../hooks/useCarga';
import { publico } from '../../services/estudio';

const iniciales = (n = '') => n.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

// Quienes tienen perfil público en el panel. Fotos grandes solo cuando todos tienen la suya;
// mientras tanto, las iniciales en chico. Sin nadie, no aparece.
export default function EquipoInicio() {
  const { datos } = useCarga(() => publico.equipo());
  const equipo = datos?.equipo?.slice(0, 3) || [];
  if (!equipo.length) return null;
  const conFotos = equipo.every((p) => p.fotoUrl);
  return (
    <section className="contenedor pt-16 lg:pt-20">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="font-heading text-3xl font-semibold text-primary-900">Quiénes somos</h2>
        <Link to="/equipo" className="py-2 text-sm font-medium text-acento-700 hover:underline">Conocer al equipo</Link>
      </div>
      <ul className="mt-6 grid gap-6 sm:grid-cols-3">
        {equipo.map((p) => (
          <li key={p.id} className={clsx('flex items-center gap-4', conFotos && 'sm:block')}>
            {p.fotoUrl ? (
              <img src={p.fotoUrl} alt="" loading="lazy" className={clsx('h-24 w-24 flex-shrink-0 rounded-xl object-cover', conFotos && 'sm:aspect-[4/3] sm:h-auto sm:w-full')} />
            ) : (
              <span aria-hidden="true" className="flex h-24 w-24 flex-shrink-0 items-center justify-center rounded-xl bg-primary-100 font-heading text-3xl text-primary-800">{iniciales(p.nombre)}</span>
            )}
            <div className={clsx(conFotos && 'sm:mt-4')}>
              <h3 className="font-heading text-xl font-semibold text-primary-900">{p.nombre}</h3>
              {p.cargo && <p className="text-sm text-secondary-600">{p.cargo}</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
