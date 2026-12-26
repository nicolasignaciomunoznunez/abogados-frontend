import { useState } from 'react';
import toast from 'react-hot-toast';
import { mensajeError } from '../services/api';
import { useCarga } from '../hooks/useCarga';
import { fechaReunion } from '../domain/reuniones';
import { Cargando, ErrorCarga, EstadoVacio } from './ui/Basicos';
import Modal, { PieModal } from './ui/Modal';
import Spinner from './ui/Spinner';
import SelectorHora from './SelectorHora';

// Modal para mover una reunión. Lo usan la página del cliente y el panel:
// cada uno pasa de dónde salen las horas y cómo se guarda.
export default function CambiarHora({ abierto, actual, cargarHoras, guardar, onCerrar, onCambiada }) {
  const [hora, setHora] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const { datos, cargando, error, recargar } = useCarga(() => (abierto ? cargarHoras() : Promise.resolve(null)), [abierto]);

  const cerrar = () => { setHora(null); onCerrar(); };
  const confirmar = async () => {
    setGuardando(true);
    try {
      const r = await guardar(hora.inicio);
      toast.success(r.message);
      setHora(null);
      onCambiada(r);
    } catch (err) {
      toast.error(mensajeError(err));
      setHora(null);
      recargar({ silenciosa: true });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal abierto={abierto} onCerrar={() => !guardando && cerrar()} titulo="Cambiar hora" subtitulo={actual ? `Hora actual: ${fechaReunion(actual)}` : null}
      pie={(
        <PieModal onCancelar={cerrar} deshabilitado={guardando}>
          <button type="button" className="btn-primary" disabled={!hora || guardando} onClick={confirmar}>
            {guardando && <Spinner />}Confirmar cambio
          </button>
        </PieModal>
      )}>
      {error ? <ErrorCarga mensaje={error} onReintentar={recargar} /> : cargando || !datos ? <Cargando texto="Buscando horas..." />
        : datos.dias.length ? <SelectorHora dias={datos.dias} valor={hora} onElegir={setHora} />
          : <EstadoVacio titulo="No quedan horas disponibles" />}
    </Modal>
  );
}
