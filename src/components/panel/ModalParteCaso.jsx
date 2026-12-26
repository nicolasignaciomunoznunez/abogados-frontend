import { useState } from 'react';
import { casos } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import { TIPOS_FECHA, hoyEnChile } from '../../domain/casos';
import Modal, { PieModal } from '../ui/Modal';
import Campo from '../ui/Campo';
import Spinner from '../ui/Spinner';

const TITULOS = {
  avances: ['Nuevo avance', 'Editar avance'],
  fechas: ['Nueva fecha', 'Editar fecha'],
  documentos: ['Subir documentos', 'Editar documento'],
};

const inicial = (parte, item) => ({
  titulo: item?.titulo || '',
  detalle: item?.detalle || '',
  fecha: item?.fecha || (parte === 'avances' ? hoyEnChile() : ''),
  hora: item?.hora || '',
  tipo: item?.tipo || 'audiencia',
  lugar: item?.lugar || '',
  nombreOriginal: item?.nombreOriginal || '',
  visibleCliente: item ? item.visibleCliente : true,
  avisar: !item,
});

const CAMPOS = {
  avances: ['titulo', 'detalle', 'fecha'],
  fechas: ['titulo', 'detalle', 'fecha', 'hora', 'tipo', 'lugar'],
  documentos: ['nombreOriginal'],
};

/**
 * Agrega o edita un avance, una fecha o documentos del caso. Montarlo con `key`
 * para que el formulario parta de cero. onGuardado(respuesta) trae el caso completo.
 */
export default function ModalParteCaso({ casoId, parte, item, onCerrar, onGuardado }) {
  const [form, setForm] = useState(() => inicial(parte, item));
  const [archivos, setArchivos] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);
  const cambiar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const guardar = async (e) => {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      const datos = Object.fromEntries([...CAMPOS[parte], 'visibleCliente'].map((k) => [k, form[k]]));
      let r;
      if (item) {
        r = await casos.editarParte(casoId, parte, item.id, datos);
      } else if (parte === 'documentos') {
        const fd = new FormData();
        fd.append('visibleCliente', form.visibleCliente);
        fd.append('avisar', form.avisar);
        archivos.forEach((a) => fd.append('documentos', a));
        r = await casos.subirDocumentos(casoId, fd);
      } else {
        r = await casos.agregarParte(casoId, parte, { ...datos, avisar: form.avisar });
      }
      onGuardado(r);
    } catch (err) {
      setError(mensajeError(err));
      setEnviando(false);
    }
  };

  return (
    <Modal abierto onCerrar={() => !enviando && onCerrar()} titulo={TITULOS[parte][item ? 1 : 0]}
      pie={(
        <PieModal onCancelar={onCerrar} deshabilitado={enviando}>
          <button type="submit" form="form-parte" className="btn-primary" disabled={enviando}>{enviando && <Spinner className="h-4 w-4" />}Guardar</button>
        </PieModal>
      )}>
      <form id="form-parte" onSubmit={guardar} className="space-y-4">
        {parte === 'documentos' ? (
          item ? (
            <Campo id="p-nombre" etiqueta="Nombre del archivo"><input id="p-nombre" className="input" required maxLength={255} value={form.nombreOriginal} onChange={cambiar('nombreOriginal')} data-autofocus /></Campo>
          ) : (
            <Campo id="p-archivos" etiqueta="Archivos" ayuda="Hasta 5 archivos PDF, Word, JPG, PNG o WEBP.">
              <input id="p-archivos" type="file" multiple required accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp" className="input" onChange={(e) => setArchivos([...e.target.files])} data-autofocus />
            </Campo>
          )
        ) : (
          <>
            {parte === 'fechas' && (
              <Campo id="p-tipo" etiqueta="Tipo">
                <select id="p-tipo" className="input" value={form.tipo} onChange={cambiar('tipo')}>
                  {Object.entries(TIPOS_FECHA).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                </select>
              </Campo>
            )}
            <Campo id="p-titulo" etiqueta="Título">
              <input id="p-titulo" className="input" required maxLength={200} value={form.titulo} onChange={cambiar('titulo')} data-autofocus
                placeholder={parte === 'avances' ? 'Presentamos la demanda' : 'Audiencia preparatoria'} />
            </Campo>
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo id="p-fecha" etiqueta="Fecha"><input id="p-fecha" type="date" className="input" required value={form.fecha} onChange={cambiar('fecha')} /></Campo>
              {parte === 'fechas' && <Campo id="p-hora" etiqueta="Hora" opcional><input id="p-hora" type="time" className="input" value={form.hora} onChange={cambiar('hora')} /></Campo>}
            </div>
            {parte === 'fechas' && (
              <Campo id="p-lugar" etiqueta="Lugar o link" opcional><input id="p-lugar" className="input" maxLength={255} value={form.lugar} onChange={cambiar('lugar')} /></Campo>
            )}
            <Campo id="p-detalle" etiqueta="Detalle" opcional>
              <textarea id="p-detalle" rows={4} className="input" maxLength={5000} value={form.detalle} onChange={cambiar('detalle')} />
            </Campo>
          </>
        )}
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-1" checked={form.visibleCliente} onChange={cambiar('visibleCliente')} />
          Lo ve el cliente
        </label>
        {!item && (
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1" checked={form.avisar && form.visibleCliente} disabled={!form.visibleCliente} onChange={cambiar('avisar')} />
            Avisarle por correo
          </label>
        )}
        {error && <p role="alert" className="text-sm text-error-600">{error}</p>}
      </form>
    </Modal>
  );
}
