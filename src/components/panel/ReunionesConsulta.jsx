import { Link } from 'react-router-dom';
import { agenda } from '../../services/estudio';
import { useCarga } from '../../hooks/useCarga';
import { ESTADOS_REUNION, MODALIDADES, fechaReunion } from '../../domain/reuniones';
import { Insignia } from '../ui/Basicos';

// Reuniones de una consulta, en el costado de su detalle
export default function ReunionesConsulta({ consultaId }) {
  const { datos } = useCarga(() => agenda.reuniones({ consultaId }), [consultaId]);
  const reuniones = datos?.reuniones || [];
  return (
    <section className="card p-4 text-sm">
      <h2 className="font-semibold text-secondary-900">Reuniones</h2>
      {reuniones.length ? (
        <ul className="mt-2 space-y-2">
          {reuniones.map((r) => (
            <li key={r.id} className="flex items-start justify-between gap-2 rounded-lg border border-secondary-200 px-3 py-2">
              <span>{fechaReunion(r.inicio)}<br /><span className="text-xs text-secondary-500">{MODALIDADES[r.modalidad]} con {r.abogadoNombre}</span></span>
              <Insignia clase={ESTADOS_REUNION[r.estado].clase}>{ESTADOS_REUNION[r.estado].etiqueta}</Insignia>
            </li>
          ))}
        </ul>
      ) : <p className="mt-1 text-secondary-500">Para invitar al cliente a elegir hora, escribe {'{linkAgenda}'} en tu respuesta.</p>}
      <Link to="/panel/agenda" className="mt-3 inline-block text-primary-700 hover:underline">Ver agenda</Link>
    </section>
  );
}
