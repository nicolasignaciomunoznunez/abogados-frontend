import { useState } from 'react';
import toast from 'react-hot-toast';
import { catalogo } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import { useCarga } from '../../hooks/useCarga';
import { useConfirmacion } from '../../hooks/useConfirmacion';
import { useEstudioStore } from '../../stores/estudioStore';
import { formatearFechaHora } from '../../utils/formato';
import { Cargando, ErrorCarga, EstadoVacio, Insignia, Pestanas } from '../../components/ui/Basicos';
import EncabezadoPagina from '../../components/ui/EncabezadoPagina';
import DialogoConfirmacion from '../../components/ui/DialogoConfirmacion';
import Modal, { PieModal } from '../../components/ui/Modal';
import Campo from '../../components/ui/Campo';

const VACIA = { pregunta: '', respuesta: '', palabrasClave: '', areaId: '', servicioSugeridoId: '', publica: true, orden: 0 };

export default function PreguntasFrecuentes() {
  const areas = useEstudioStore((s) => s.areas);
  const [vista, setVista] = useState('faq');
  const faqs = useCarga(() => catalogo.faq());
  const servicios = useCarga(() => catalogo.servicios());
  const sinRespuesta = useCarga(() => catalogo.faqSinRespuesta(90));
  const { confirmar, dialogo } = useConfirmacion();
  const [editando, setEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const abrir = (f, pregunta) => setEditando(f
    ? { ...VACIA, ...f, palabrasClave: f.palabrasClave || '', areaId: f.areaId || '', servicioSugeridoId: f.servicioSugeridoId || '', publica: !!f.publica }
    : { ...VACIA, pregunta: pregunta || '', palabrasClave: pregunta || '' });
  const cambiar = (c) => (e) => setEditando((f) => ({ ...f, [c]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    const { pregunta, respuesta, palabrasClave, areaId, servicioSugeridoId, publica, orden } = editando;
    const datos = { pregunta, respuesta, palabrasClave, areaId: areaId || null, servicioSugeridoId: servicioSugeridoId || null, publica, orden: Number(orden) || 0 };
    try {
      if (editando.id) await catalogo.actualizarFaq(editando.id, datos);
      else await catalogo.crearFaq(datos);
      toast.success('Pregunta guardada');
      setEditando(null);
      faqs.recargar({ silenciosa: true });
    } catch (err) {
      toast.error(mensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (f) => {
    if (!(await confirmar({ titulo: '¿Eliminar esta pregunta?', mensaje: f.pregunta, accion: 'Eliminar', peligro: true }))) return;
    try { await catalogo.eliminarFaq(f.id); toast.success('Pregunta eliminada'); faqs.recargar({ silenciosa: true }); } catch (err) { toast.error(mensajeError(err)); }
  };

  const utilidad = (f) => {
    const votos = f.vecesUtil + f.vecesNoUtil;
    return votos ? `${Math.round((f.vecesUtil / votos) * 100)}% útil (${votos})` : 'sin votos';
  };

  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo="Preguntas frecuentes" descripcion="Lo que responde el buscador de la web antes de que el cliente escriba"
        acciones={<button type="button" className="btn-primary" onClick={() => abrir(null)}>Nueva pregunta</button>} />
      <Pestanas etiqueta="Vista" valor={vista} onCambiar={setVista} opciones={[
        { valor: 'faq', etiqueta: 'Preguntas', cantidad: faqs.datos?.faqs.length },
        { valor: 'sin', etiqueta: 'Búsquedas sin respuesta', cantidad: sinRespuesta.datos?.busquedas.length },
      ]} />

      {vista === 'faq' && (faqs.cargando ? <Cargando /> : faqs.error ? <ErrorCarga mensaje={faqs.error} onReintentar={faqs.recargar} /> : (
        <div className="card overflow-x-auto">
          <table className="tabla">
            <thead><tr><th>Pregunta</th><th>Área</th><th>Servicio sugerido</th><th>Mostrada</th><th>Utilidad</th><th /></tr></thead>
            <tbody>
              {faqs.datos.faqs.map((f) => (
                <tr key={f.id}>
                  <td><p className="font-medium text-secondary-900">{f.pregunta}</p>{!f.publica && <Insignia clase="bg-secondary-200 text-secondary-600">Oculta</Insignia>}</td>
                  <td>{f.areaNombre || 'General'}</td>
                  <td>{f.servicioSugeridoNombre || '-'}</td>
                  <td>{f.vecesMostrada}</td>
                  <td className="whitespace-nowrap">{utilidad(f)}</td>
                  <td className="whitespace-nowrap text-right">
                    <button type="button" className="text-primary-700 hover:underline" onClick={() => abrir(f)}>Editar</button>
                    <button type="button" className="ml-3 text-error-700 hover:underline" onClick={() => eliminar(f)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      {vista === 'sin' && (sinRespuesta.cargando ? <Cargando /> : !sinRespuesta.datos?.busquedas.length ? (
        <EstadoVacio titulo="Todas las búsquedas encontraron respuesta" descripcion="Últimos 90 días" />
      ) : (
        <div className="card overflow-x-auto">
          <table className="tabla">
            <thead><tr><th>Lo que buscaron</th><th>Veces</th><th>Última vez</th><th /></tr></thead>
            <tbody>
              {sinRespuesta.datos.busquedas.map((b) => (
                <tr key={b.texto}>
                  <td className="font-medium">{b.texto}</td>
                  <td>{b.veces}</td>
                  <td>{formatearFechaHora(b.ultimaVez)}</td>
                  <td className="text-right"><button type="button" className="text-primary-700 hover:underline" onClick={() => abrir(null, b.texto)}>Crear pregunta</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      <Modal abierto={!!editando} onCerrar={() => setEditando(null)} titulo={editando?.id ? 'Editar pregunta' : 'Nueva pregunta'} ancho="lg"
        pie={<PieModal onCancelar={() => setEditando(null)} deshabilitado={guardando}><button type="submit" form="form-faq" className="btn-primary" disabled={guardando}>Guardar</button></PieModal>}>
        {editando && (
          <form id="form-faq" onSubmit={guardar} className="grid gap-4 sm:grid-cols-2">
            <Campo id="f-pregunta" etiqueta="Pregunta" className="sm:col-span-2"><input id="f-pregunta" required className="input" value={editando.pregunta} onChange={cambiar('pregunta')} maxLength={255} /></Campo>
            <Campo id="f-respuesta" etiqueta="Respuesta" className="sm:col-span-2"><textarea id="f-respuesta" required rows={6} className="input" value={editando.respuesta} onChange={cambiar('respuesta')} /></Campo>
            <Campo id="f-claves" etiqueta="Palabras clave" ayuda="Separadas por coma. Pesan más que el texto en el buscador." className="sm:col-span-2">
              <input id="f-claves" className="input" value={editando.palabrasClave} onChange={cambiar('palabrasClave')} maxLength={500} />
            </Campo>
            <Campo id="f-area" etiqueta="Área">
              <select id="f-area" className="input" value={editando.areaId} onChange={cambiar('areaId')}>
                <option value="">General</option>
                {areas.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
              </select>
            </Campo>
            <Campo id="f-servicio" etiqueta="Servicio sugerido" ayuda='Muestra el botón "Cotizar este servicio"'>
              <select id="f-servicio" className="input" value={editando.servicioSugeridoId} onChange={cambiar('servicioSugeridoId')}>
                <option value="">Ninguno</option>
                {(servicios.datos?.servicios || []).filter((s) => s.activo).map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
              </select>
            </Campo>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editando.publica} onChange={cambiar('publica')} /> Pública en la web</label>
          </form>
        )}
      </Modal>
      <DialogoConfirmacion {...dialogo} />
    </div>
  );
}
