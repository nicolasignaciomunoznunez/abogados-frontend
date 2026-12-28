import { Link } from 'react-router-dom';
import { useEstudioStore } from '../../stores/estudioStore';
import { PROBLEMAS } from '../../domain/problemas';

// Accesos por problema: cada uno abre el formulario con su área ya elegida.
// Un problema se quita si su área se desactivó en el panel.
export default function ProblemasFrecuentes() {
  const areas = useEstudioStore((s) => s.areas);
  const lista = PROBLEMAS.filter((p) => !areas.length || areas.some((a) => a.slug === p.area));
  if (!lista.length) return null;
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
      {lista.map((p) => (
        <li key={p.texto}>
          <Link
            to={`/cotizar?area=${p.area}`}
            className="group relative flex h-32 items-end overflow-hidden rounded-xl bg-primary-900 text-white shadow-lg ring-1 ring-white/15 focus-visible:outline-acento-400 sm:h-40 lg:h-60"
          >
            <img src={p.foto} alt="" width="800" height="450" className={`absolute inset-0 h-full w-full object-cover ${p.encuadre} transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none`} />
            <span className="absolute inset-0 bg-gradient-to-t from-primary-950 via-primary-950/60 to-primary-950/10" />
            <span className="relative flex w-full items-end justify-between gap-2 p-3 font-heading text-lg font-semibold leading-tight lg:p-4 lg:text-xl">
              {p.texto}
              <span aria-hidden="true" className="text-acento-300">→</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
