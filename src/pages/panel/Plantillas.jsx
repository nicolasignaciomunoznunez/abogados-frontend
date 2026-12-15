import { useState } from 'react';
import toast from 'react-hot-toast';
import { plantillas } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import { useCarga } from '../../hooks/useCarga';
import { useConfirmacion } from '../../hooks/useConfirmacion';
import { useAuthStore, esAdmin } from '../../stores/authStore';
import { useEstudioStore } from '../../stores/estudioStore';
import { Cargando, ErrorCarga, EstadoVacio, Insignia } from '../../components/ui/Basicos';
import EncabezadoPagina from '../../components/ui/EncabezadoPagina';
import DialogoConfirmacion from '../../components/ui/DialogoConfirmacion';
import Modal, { PieModal } from '../../components/ui/Modal';
import Campo from '../../components/ui/Campo';

const TIPOS = { consulta: 'Respuesta a consulta', cotizacion: 'Cotización', seguimiento: 'Seguimiento', rechazo: 'Rechazo / derivación', acuse: 'Acuse automático' };
const VACIA = { titulo: '', atajo: '', tipo: 'consulta', areaId: '', asunto: '', cuerpo: '', compartida: false, esAutomatica: false, activa: true };

export default function Plantillas() {
  const usuario = useAuthStore((s) => s.usuario);
  const admin = esAdmin(usuario);
  const areas = useEstudioStore((s) => s.areas);
  const { datos, cargando, error, recargar } = useCarga(() => plantillas.listar());
  const { confirmar, dialogo } = useConfirmacion();
  const [editando, setEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const abrir = (p) => setEditando(p ? {
    ...VACIA, ...p, atajo: p.atajo || '', asunto: p.asunto || '', areaId: p.areaId || '',
    compartida: !!p.compartida, esAutomatica: !!p.esAutomatica, activa: !!p.activa,
  } : { ...VACIA, compartida: admin });

  const cambiar = (campo) => (e) => setEditando((p) => ({ ...p, [campo]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const insertarVariable = (v) => setEditando((p) => ({ ...p, cuerpo: `${p.cuerpo}${v}` }));

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    const { titulo, atajo, tipo, areaId, asunto, cuerpo, compartida, esAutomatica, activa } = editando;
    const cuerpoPeticion = { titulo, atajo, tipo, areaId: areaId || null, asunto, cuerpo, activa, ...(admin ? { compartida, esAutomatica } : {}) };
    try {
      if (editando.id) await plantillas.actualizar(editando.id, cuerpoPeticion);
      else await plantillas.crear(cuerpoPeticion);
      toast.success('Plantilla guardada');
      setEditando(null);
      recargar({ silenciosa: true });
    } catch (err) {
      toast.error(mensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (p) => {
    if (!(await confirmar({ titulo: `¿Eliminar "${p.titulo}"?`, accion: 'Eliminar', peligro: true }))) return;
    try {
      await plantillas.eliminar(p.id);
      toast.success('Plantilla eliminada');
      recargar({ silenciosa: true });
    } catch (err) {
      toast.error(mensajeError(err));
    }
  };

  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo="Plantillas de respuesta" descripcion="Respuestas listas para enviar en un clic. Escribe /atajo en la bandeja para usarlas."
        acciones={<button type="button" className="btn-primary" onClick={() => abrir(null)}>Nueva plantilla</button>} />
      {cargando ? <Cargando /> : error ? <ErrorCarga mensaje={error} onReintentar={recargar} /> : !datos.plantillas.length ? (
        <EstadoVacio titulo="Sin plantillas" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {datos.plantillas.map((p) => (
            <article key={p.id} className="card flex flex-col p-4">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-semibold text-secondary-900">{p.titulo}</h2>
                {p.atajo && <code className="rounded bg-secondary-100 px-1.5 text-xs">{p.atajo}</code>}
                <Insignia clase="bg-primary-50 text-primary-700">{TIPOS[p.tipo]}</Insignia>
                {p.compartida ? <Insignia clase="bg-secondary-100 text-secondary-600">Compartida</Insignia> : <Insignia clase="bg-acento-50 text-acento-800">Propia</Insignia>}
                {!p.activa && <Insignia clase="bg-secondary-200 text-secondary-500">Inactiva</Insignia>}
              </div>
              <p className="mt-1 text-xs text-secondary-500">{p.areaNombre || 'Todas las áreas'} · usada {p.vecesUsada} {p.vecesUsada === 1 ? 'vez' : 'veces'}</p>
              <p className="mt-2 line-clamp-4 whitespace-pre-line text-sm text-secondary-700">{p.cuerpo}</p>
              {p.editable && (
                <div className="mt-auto flex gap-2 pt-3">
                  <button type="button" className="btn-secondary min-h-0 py-1.5" onClick={() => abrir(p)}>Editar</button>
                  <button type="button" className="btn-ghost min-h-0 py-1.5 text-error-700" onClick={() => eliminar(p)}>Eliminar</button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <Modal abierto={!!editando} onCerrar={() => setEditando(null)} titulo={editando?.id ? 'Editar plantilla' : 'Nueva plantilla'} ancho="lg"
        pie={<PieModal onCancelar={() => setEditando(null)} deshabilitado={guardando}><button type="submit" form="form-plantilla" className="btn-primary" disabled={guardando}>Guardar</button></PieModal>}>
        {editando && (
          <form id="form-plantilla" onSubmit={guardar} className="grid gap-4 sm:grid-cols-2">
            <Campo id="p-titulo" etiqueta="Título"><input id="p-titulo" required className="input" value={editando.titulo} onChange={cambiar('titulo')} maxLength={120} /></Campo>
            <Campo id="p-atajo" etiqueta="Atajo" opcional ayuda="Ej: /honorarios"><input id="p-atajo" className="input" value={editando.atajo} onChange={cambiar('atajo')} maxLength={40} /></Campo>
            <Campo id="p-tipo" etiqueta="Tipo">
              <select id="p-tipo" className="input" value={editando.tipo} onChange={cambiar('tipo')}>
                {Object.entries(TIPOS).filter(([v]) => admin || v !== 'acuse').map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
            </Campo>
            <Campo id="p-area" etiqueta="Área">
              <select id="p-area" className="input" value={editando.areaId} onChange={cambiar('areaId')}>
                <option value="">Todas</option>
                {areas.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
              </select>
            </Campo>
            <Campo id="p-asunto" etiqueta="Asunto del correo" opcional className="sm:col-span-2"><input id="p-asunto" className="input" value={editando.asunto} onChange={cambiar('asunto')} maxLength={200} /></Campo>
            <Campo id="p-cuerpo" etiqueta="Texto" className="sm:col-span-2">
              <textarea id="p-cuerpo" required rows={10} className="input" value={editando.cuerpo} onChange={cambiar('cuerpo')} maxLength={10000} />
            </Campo>
            <div className="flex flex-wrap gap-1 sm:col-span-2">
              {(datos?.variables || []).map((v) => <button key={v} type="button" className="rounded border border-secondary-300 px-2 py-0.5 text-xs hover:bg-secondary-50" onClick={() => insertarVariable(v)}>{v}</button>)}
            </div>
            <div className="flex flex-wrap gap-4 text-sm sm:col-span-2">
              <label className="flex items-center gap-2"><input type="checkbox" checked={editando.activa} onChange={cambiar('activa')} /> Activa</label>
              {admin && <label className="flex items-center gap-2"><input type="checkbox" checked={editando.compartida} onChange={cambiar('compartida')} /> Compartida con el equipo</label>}
              {admin && editando.tipo === 'acuse' && <label className="flex items-center gap-2"><input type="checkbox" checked={editando.esAutomatica} onChange={cambiar('esAutomatica')} /> Se envía sola al recibir una consulta</label>}
            </div>
          </form>
        )}
      </Modal>
      <DialogoConfirmacion {...dialogo} />
    </div>
  );
}
