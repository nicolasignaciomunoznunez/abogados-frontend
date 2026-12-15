import { Link } from 'react-router-dom';
import { useEstudioStore } from '../../stores/estudioStore';
import { Cargando } from '../../components/ui/Basicos';

export default function Areas() {
  const { areas, cargado } = useEstudioStore();
  return (
    <div className="contenedor py-12">
      <h1 className="font-heading text-4xl font-semibold text-primary-900">Áreas de práctica</h1>
      <p className="mt-2 text-secondary-600">Elige un área para ver sus servicios, precios de referencia y preguntas frecuentes.</p>
      {!areas.length && cargado ? <Cargando /> : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {areas.map((a) => (
            <Link key={a.id} to={`/areas/${a.slug}`} className="card p-6 hover:shadow-md">
              <h2 className="font-heading text-xl font-semibold text-primary-900">{a.nombre}</h2>
              {a.descripcion && <p className="mt-2 text-sm text-secondary-600">{a.descripcion}</p>}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
