import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { cotizaciones } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import { useEstudioStore } from '../../stores/estudioStore';
import Modal, { PieModal } from '../ui/Modal';
import Campo from '../ui/Campo';

// Cotización en blanco (sin consulta previa): datos mínimos y al editor
export default function NuevaCotizacion({ abierto, onCerrar }) {
  const areas = useEstudioStore((s) => s.areas);
  const navegar = useNavigate();
  const [f, setF] = useState({ nombreCliente: '', emailCliente: '', titulo: '', areaId: '', moneda: 'CLP' });
  const [enviando, setEnviando] = useState(false);
  const cambiar = (c) => (e) => setF((x) => ({ ...x, [c]: e.target.value }));

  const crear = async (e) => {
    e.preventDefault();
    setEnviando(true);
    try {
      const r = await cotizaciones.crear({ ...f, areaId: f.areaId || null });
      navegar(`/panel/cotizaciones/${r.cotizacion.id}`);
    } catch (err) {
      toast.error(mensajeError(err));
      setEnviando(false);
    }
  };

  return (
    <Modal abierto={abierto} onCerrar={onCerrar} titulo="Nueva cotización" subtitulo="Para partir desde una consulta, ábrela y usa Crear cotización."
      pie={<PieModal onCancelar={onCerrar} deshabilitado={enviando}><button type="submit" form="form-nueva-cot" className="btn-primary" disabled={enviando}>Crear borrador</button></PieModal>}>
      <form id="form-nueva-cot" onSubmit={crear} className="grid gap-4 sm:grid-cols-2">
        <Campo id="nc-titulo" etiqueta="Título" className="sm:col-span-2"><input id="nc-titulo" required className="input" value={f.titulo} onChange={cambiar('titulo')} placeholder="Ej: Divorcio de común acuerdo" data-autofocus /></Campo>
        <Campo id="nc-nombre" etiqueta="Cliente"><input id="nc-nombre" required className="input" value={f.nombreCliente} onChange={cambiar('nombreCliente')} /></Campo>
        <Campo id="nc-email" etiqueta="Email del cliente"><input id="nc-email" type="email" required className="input" value={f.emailCliente} onChange={cambiar('emailCliente')} /></Campo>
        <Campo id="nc-area" etiqueta="Área" opcional>
          <select id="nc-area" className="input" value={f.areaId} onChange={cambiar('areaId')}>
            <option value="">Sin área</option>
            {areas.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
          </select>
        </Campo>
        <Campo id="nc-moneda" etiqueta="Moneda">
          <select id="nc-moneda" className="input" value={f.moneda} onChange={cambiar('moneda')}><option value="CLP">CLP</option><option value="UF">UF</option></select>
        </Campo>
      </form>
    </Modal>
  );
}
