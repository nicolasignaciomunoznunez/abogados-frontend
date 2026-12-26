import { useState } from 'react';
import toast from 'react-hot-toast';
import { consultas } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import Spinner from '../ui/Spinner';

/** Pide a la IA una respuesta para la consulta. `onSugerencia` la pone en el redactor: no envía nada. */
export default function SugerirRespuestaIA({ consultaId, hayTexto, onSugerencia }) {
  const [indicaciones, setIndicaciones] = useState('');
  const [pensando, setPensando] = useState(false);

  const sugerir = async () => {
    setPensando(true);
    try {
      onSugerencia(await consultas.sugerirRespuesta(consultaId, indicaciones.trim()));
    } catch (err) {
      toast.error(mensajeError(err));
    } finally {
      setPensando(false);
    }
  };

  return (
    <div className="mt-3 flex flex-col gap-2 sm:flex-row">
      <label htmlFor="ia-indicaciones" className="sr-only">Indicaciones para la IA</label>
      <input id="ia-indicaciones" className="input py-1.5 text-sm sm:flex-1" maxLength={500} value={indicaciones}
        placeholder="Indicaciones para la IA (opcional): pide el contrato, ofrece reunión…"
        onChange={(e) => setIndicaciones(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!pensando) sugerir(); } }} />
      <button type="button" className="btn-secondary whitespace-nowrap" onClick={sugerir} disabled={pensando}
        title={hayTexto ? 'Reemplaza el texto que ya escribiste' : undefined}>
        {pensando && <Spinner className="h-4 w-4" />}{pensando ? 'Redactando…' : 'Sugerir con IA'}
      </button>
    </div>
  );
}
