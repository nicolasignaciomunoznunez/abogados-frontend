import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { publico } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import { useCarga } from '../../hooks/useCarga';
import { useEstudioStore } from '../../stores/estudioStore';
import { ESTADOS_REUNION, MODALIDADES, fechaReunion, urlGoogleCalendar } from '../../domain/reuniones';
import { Cargando, ErrorCarga, Insignia } from '../../components/ui/Basicos';
import CambiarHora from '../../components/CambiarHora';
import Modal, { PieModal } from '../../components/ui/Modal';
import Campo from '../../components/ui/Campo';

// Página del link del correo: ver, cambiar de hora o cancelar sin cuenta
export default function ReunionCliente() {
  const { codigo } = useParams();
  const [params] = useSearchParams();
  const t = params.get('t') || '';
  const estudio = useEstudioStore((s) => s.estudio);
  const { datos, cargando, error, setDatos } = useCarga(() => publico.reunion(codigo, t), [codigo, t]);
  const [modal, setModal] = useState(null); // 'hora' | 'cancelar'
  const [motivo, setMotivo] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (cargando) return <Cargando />;
  if (error) return <div className="contenedor max-w-2xl py-16"><ErrorCarga mensaje={error} /></div>;
  const r = datos.reunion;
  const estado = ESTADOS_REUNION[r.estado];

  const cancelar = async (e) => {
    e.preventDefault();
    setEnviando(true);
    try {
      const res = await publico.cancelarReunion(codigo, t, motivo.trim());
      toast.success(res.message);
      setDatos({ reunion: res.reunion });
      setModal(null);
    } catch (err) {
      toast.error(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="contenedor max-w-2xl py-12">
      <p className="text-sm text-secondary-500">Reunión {r.codigo}</p>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-heading text-3xl font-semibold text-primary-900">Hola, {r.nombre.split(' ')[0]}</h1>
        <Insignia clase={estado?.clase}>{estado?.etiqueta}</Insignia>
      </div>

      <div className="card mt-6 p-5 sm:p-8">
        <p className={`text-xl font-semibold text-primary-900 ${r.estado === 'cancelada' ? 'line-through' : ''}`}>{fechaReunion(r.inicio)}</p>
        <p className="text-sm text-secondary-500">Hora de Chile</p>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="text-secondary-500">Con</dt><dd>{r.abogado}</dd></div>
          <div><dt className="text-secondary-500">Modalidad</dt><dd>{MODALIDADES[r.modalidad]}</dd></div>
          {r.direccion && <div className="sm:col-span-2"><dt className="text-secondary-500">Dirección</dt><dd>{r.direccion}</dd></div>}
        </dl>
        {r.puedeModificar && (
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            {r.linkVideollamada && <a href={r.linkVideollamada} target="_blank" rel="noreferrer" className="btn-primary">Entrar a la videollamada</a>}
            <a href={urlGoogleCalendar(r, estudio.nombre)} target="_blank" rel="noreferrer" className="btn-secondary">Agregar a Google Calendar</a>
          </div>
        )}
        {/* Ya empezó: no se puede cambiar, pero sí entrar */}
        {!r.puedeModificar && r.linkVideollamada && new Date(r.fin) > new Date() && (
          <a href={r.linkVideollamada} target="_blank" rel="noreferrer" className="btn-primary mt-5">Entrar a la videollamada</a>
        )}
      </div>

      {r.puedeModificar && (
        <>
          <p className="mt-4 text-sm text-secondary-600">Te enviamos estos datos por correo y te recordaremos la reunión antes de la hora.</p>
          <div className="mt-6 flex gap-3">
            <button type="button" className="btn-secondary" onClick={() => setModal('hora')}>Cambiar hora</button>
            <button type="button" className="btn-ghost text-error-700" onClick={() => setModal('cancelar')}>Cancelar reunión</button>
          </div>
        </>
      )}
      {r.estado === 'cancelada' && (
        <div className="mt-6 rounded-lg bg-secondary-100 px-4 py-3 text-sm text-secondary-700">
          <p>{r.canceladaPor === 'estudio' ? 'El estudio canceló esta reunión.' : 'Cancelaste esta reunión.'}{r.canceladaPor === 'estudio' && r.motivoCancelacion ? ` Motivo: ${r.motivoCancelacion}` : ''}</p>
          <Link to="/agendar" className="mt-2 inline-block font-medium text-primary-700 underline">Agendar otra hora</Link>
        </div>
      )}

      <CambiarHora
        abierto={modal === 'hora'}
        actual={r.inicio}
        cargarHoras={() => publico.horasAgenda({ modalidad: r.modalidad, abogadoId: r.abogadoId })}
        guardar={(inicio) => publico.reagendar(codigo, t, inicio)}
        onCerrar={() => setModal(null)}
        onCambiada={(res) => { setDatos({ reunion: res.reunion }); setModal(null); }}
      />
      <Modal abierto={modal === 'cancelar'} onCerrar={() => setModal(null)} titulo="Cancelar reunión" ancho="sm"
        pie={<PieModal onCancelar={() => setModal(null)} deshabilitado={enviando}><button type="submit" form="form-cancelar" className="btn-danger" disabled={enviando}>Cancelar reunión</button></PieModal>}>
        <form id="form-cancelar" onSubmit={cancelar}>
          <Campo id="motivo" etiqueta="¿Por qué cancelas?" opcional>
            <textarea id="motivo" rows={3} maxLength={255} className="input" value={motivo} onChange={(e) => setMotivo(e.target.value)} data-autofocus />
          </Campo>
        </form>
      </Modal>
    </div>
  );
}
