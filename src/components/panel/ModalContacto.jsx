import { useState } from 'react';
import toast from 'react-hot-toast';
import { cotizaciones } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import { hoyEnChile } from '../../domain/casos';
import { RESULTADOS_CONTACTO, proximoContacto } from '../../domain/seguimiento';
import Modal, { PieModal } from '../ui/Modal';
import Campo from '../ui/Campo';
import Spinner from '../ui/Spinner';

// Anota cómo resultó el contacto y cuándo volver a llamar. Se monta por cotización (key), así parte limpio.
export default function ModalContacto({ cotizacion: c, onCerrar, onGuardado }) {
  const hoy = hoyEnChile();
  const [resultado, setResultado] = useState('hablamos');
  const [nota, setNota] = useState('');
  const [volver, setVolver] = useState(true);
  const [fecha, setFecha] = useState(proximoContacto('hablamos', hoy));
  const [guardando, setGuardando] = useState(false);

  const elegir = (valor) => {
    setResultado(valor);
    setFecha(proximoContacto(valor, hoy));
  };

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      const r = await cotizaciones.registrarContacto(c.id, { resultado, nota: nota.trim() || null, volverEl: volver ? fecha : null });
      toast.success(r.message);
      onGuardado();
    } catch (err) {
      toast.error(mensajeError(err));
      setGuardando(false);
    }
  };

  return (
    <Modal abierto onCerrar={onCerrar} titulo="Anotar contacto" antetitulo={`${c.nombreCliente} · ${c.codigo}`} ancho="sm" pie={(
      <PieModal onCancelar={onCerrar} deshabilitado={guardando}>
        <button type="submit" form="form-contacto" className="btn-primary" disabled={guardando}>{guardando && <Spinner className="h-4 w-4" />} Guardar</button>
      </PieModal>
    )}>
      <form id="form-contacto" onSubmit={guardar} className="space-y-4">
        <fieldset>
          <legend className="mb-1.5 text-[13px] font-semibold text-secondary-700">¿Cómo te fue?</legend>
          <div className="space-y-2">
            {Object.entries(RESULTADOS_CONTACTO).map(([valor, texto]) => (
              <label key={valor} className="flex items-center gap-2 text-sm">
                <input type="radio" name="resultado" value={valor} checked={resultado === valor} onChange={() => elegir(valor)} /> {texto}
              </label>
            ))}
          </div>
        </fieldset>
        <Campo id="nota" etiqueta="Nota" opcional ayuda="Solo la ve el estudio">
          <textarea id="nota" rows={3} maxLength={400} className="input" value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Lo está conversando con su familia" />
        </Campo>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={volver} onChange={(e) => setVolver(e.target.checked)} /> Volver a contactar
        </label>
        {volver && (
          <Campo id="volverEl" etiqueta="¿Qué día?" ayuda="Ese día vuelve a aparecer en la lista">
            <input id="volverEl" type="date" required className="input" min={proximoContacto('no_contesto', hoy)} value={fecha} onChange={(e) => setFecha(e.target.value)} />
          </Campo>
        )}
      </form>
    </Modal>
  );
}
