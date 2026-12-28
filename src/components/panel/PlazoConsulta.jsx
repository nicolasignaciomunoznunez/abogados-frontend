import { useState } from 'react';
import Campo from '../ui/Campo';
import { Insignia } from '../ui/Basicos';
import Modal, { PieModal } from '../ui/Modal';
import { consultas } from '../../services/estudio';
import { NIVEL_PLAZO, cuantoFalta } from '../../domain/plazos';
import { formatearFecha } from '../../utils/formato';

// Plazo legal de la consulta: verlo, corregirlo o quitarlo cuando se cumple.
// `accion(fn, exito)` ejecuta la petición, avisa y recarga (la misma del detalle).
export default function PlazoConsulta({ consulta, accion, ocupado, confirmar }) {
  const { plazo } = consulta;
  const [editando, setEditando] = useState(null); // { titulo, vence }

  const guardar = async (e) => {
    e.preventDefault();
    if (await accion(() => consultas.fijarPlazo(consulta.id, editando), 'Plazo guardado')) setEditando(null);
  };
  const quitar = async () => {
    const si = await confirmar({ titulo: '¿Quitar este plazo?', mensaje: 'Hazlo cuando ya se cumplió o no corresponde. La consulta deja de avisar por correo y vuelve a su lugar en la bandeja.', accion: 'Quitar plazo' });
    if (si) accion(() => consultas.quitarPlazo(consulta.id), 'Plazo quitado');
  };

  return (
    <section className="card p-4 text-sm">
      <h2 className="font-semibold text-secondary-900">Plazo legal</h2>
      {plazo ? (
        <>
          <p className="mt-2 text-secondary-800">{plazo.titulo}</p>
          <p className="mt-1 flex flex-wrap items-center gap-2">
            <span className="font-semibold text-secondary-900">{formatearFecha(plazo.vence)}</span>
            <Insignia clase={NIVEL_PLAZO[plazo.nivel]}>{cuantoFalta(plazo.dias)}</Insignia>
          </p>
          {plazo.venceMaximo && plazo.venceMaximo !== plazo.vence && <p className="mt-1 text-secondary-600">Reclamó en la Inspección: tope absoluto {formatearFecha(plazo.venceMaximo)}.</p>}
          {plazo.origen === 'diagnostico' && <p className="mt-2 text-xs text-secondary-500">Calculado con lo que respondió el cliente. Confírmalo con sus documentos.</p>}
          <div className="mt-3 flex gap-2">
            <button type="button" className="btn-secondary flex-1" disabled={ocupado} onClick={() => setEditando({ titulo: plazo.titulo, vence: plazo.vence })}>Corregir</button>
            <button type="button" className="btn-ghost flex-1" disabled={ocupado} onClick={quitar}>Quitar</button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-1 text-secondary-500">Sin plazo registrado.</p>
          <button type="button" className="btn-secondary mt-3 w-full" disabled={ocupado} onClick={() => setEditando({ titulo: '', vence: '' })}>Agregar plazo</button>
        </>
      )}

      <Modal abierto={Boolean(editando)} onCerrar={() => setEditando(null)} titulo="Plazo legal" ancho="sm"
        pie={<PieModal onCancelar={() => setEditando(null)} deshabilitado={ocupado}><button type="submit" form="form-plazo" className="btn-primary" disabled={ocupado || !editando?.titulo.trim() || !editando?.vence}>Guardar</button></PieModal>}>
        {editando && (
          <form id="form-plazo" onSubmit={guardar} className="space-y-4">
            <Campo id="plazo-titulo" etiqueta="Qué hay que hacer" ayuda="Por ejemplo: demandar por el despido">
              <input id="plazo-titulo" className="input" maxLength={150} value={editando.titulo} onChange={(e) => setEditando({ ...editando, titulo: e.target.value })} data-autofocus />
            </Campo>
            <Campo id="plazo-vence" etiqueta="Último día" ayuda="Avisamos por correo 15, 5 y 1 días antes.">
              <input id="plazo-vence" type="date" className="input" value={editando.vence} onChange={(e) => setEditando({ ...editando, vence: e.target.value })} />
            </Campo>
          </form>
        )}
      </Modal>
    </section>
  );
}
