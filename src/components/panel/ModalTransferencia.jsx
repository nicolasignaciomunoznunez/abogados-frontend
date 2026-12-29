import { useState } from 'react';
import toast from 'react-hot-toast';
import { cotizaciones } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import { hoyEnChile } from '../../domain/casos';
import { formatearMonto } from '../../utils/formato';
import Modal, { PieModal } from '../ui/Modal';
import Campo from '../ui/Campo';
import Spinner from '../ui/Spinner';

// Un admin anota una transferencia recibida. `pendientes`: lo que falta por pagar
// ({ cuotaNumero, descripcion, monto }; cuotaNumero null = el total). Se monta al abrirlo, así parte limpio.
export default function ModalTransferencia({ cotizacion: c, pendientes, onCerrar, onGuardado }) {
  const [indice, setIndice] = useState(0);
  const [monto, setMonto] = useState('');
  const [fecha, setFecha] = useState(hoyEnChile());
  const [nota, setNota] = useState('');
  const [avisar, setAvisar] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const enUf = c.moneda === 'UF';
  const texto = (p) => `${p.descripcion}: ${formatearMonto(p.monto, c.moneda)}`;

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      const r = await cotizaciones.registrarTransferencia(c.id, {
        cuotaNumero: pendientes[indice].cuotaNumero, fecha, nota: nota.trim() || null, avisar, ...(enUf ? { monto: Number(monto) } : {}),
      });
      toast[r.emailEnviado === false ? 'error' : 'success'](r.message);
      onGuardado();
    } catch (err) {
      toast.error(mensajeError(err));
      setGuardando(false);
    }
  };

  return (
    <Modal abierto onCerrar={() => !guardando && onCerrar()} titulo="Registrar transferencia" antetitulo={`${c.nombreCliente} · ${c.codigo}`} ancho="sm" pie={(
      <PieModal onCancelar={onCerrar} deshabilitado={guardando}>
        <button type="submit" form="form-transferencia" className="btn-primary" disabled={guardando}>{guardando && <Spinner className="h-4 w-4" />} Registrar</button>
      </PieModal>
    )}>
      <form id="form-transferencia" onSubmit={guardar} className="space-y-4">
        {pendientes.length > 1 ? (
          <Campo id="cuota" etiqueta="¿Qué pagó?">
            <select id="cuota" className="input" value={indice} onChange={(e) => setIndice(Number(e.target.value))}>
              {pendientes.map((p, i) => <option key={p.cuotaNumero} value={i}>{texto(p)}</option>)}
            </select>
          </Campo>
        ) : <p className="text-sm font-medium text-secondary-900">{texto(pendientes[0])}</p>}
        {enUf && (
          <Campo id="montoRecibido" etiqueta="Monto recibido, en pesos">
            <input id="montoRecibido" type="number" min="1" step="1" required className="input" value={monto} onChange={(e) => setMonto(e.target.value)} />
          </Campo>
        )}
        <Campo id="fechaTransferencia" etiqueta="Fecha de la transferencia">
          <input id="fechaTransferencia" type="date" required className="input" max={hoyEnChile()} value={fecha} onChange={(e) => setFecha(e.target.value)} />
        </Campo>
        <Campo id="notaTransferencia" etiqueta="Nota" opcional ayuda="Solo la ve el estudio">
          <input id="notaTransferencia" maxLength={255} className="input" value={nota} onChange={(e) => setNota(e.target.value)} placeholder="N° de operación o banco" />
        </Campo>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={avisar} onChange={(e) => setAvisar(e.target.checked)} /> Enviar comprobante a {c.emailCliente}
        </label>
      </form>
    </Modal>
  );
}
