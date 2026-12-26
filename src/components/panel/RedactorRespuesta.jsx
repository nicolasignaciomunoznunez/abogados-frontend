import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';
import { plantillas as apiPlantillas, consultas as apiConsultas } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import { useCarga } from '../../hooks/useCarga';
import Spinner from '../ui/Spinner';
import AvisosIA from './AvisosIA';
import SugerirRespuestaIA from './SugerirRespuestaIA';

const TIPOS = { consulta: 'Respuesta', cotizacion: 'Cotización', seguimiento: 'Seguimiento', rechazo: 'Rechazo', acuse: 'Acuse' };

/**
 * Responder en un clic: elige una plantilla (o escribe /atajo), se rellenan las variables
 * con los datos de la consulta y se envía. También sirve para notas internas.
 */
export default function RedactorRespuesta({ consulta, onEnviado, conIA = false }) {
  const { datos } = useCarga(() => apiPlantillas.listar());
  const [plantillaId, setPlantillaId] = useState(null);
  const [asunto, setAsunto] = useState('');
  const [cuerpo, setCuerpo] = useState('');
  const [interno, setInterno] = useState(false);
  const [cargandoPlantilla, setCargandoPlantilla] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [sugerencia, setSugerencia] = useState(null);

  const disponibles = useMemo(
    () => (datos?.plantillas || []).filter((p) => p.activa && p.tipo !== 'acuse' && (!p.areaId || p.areaId === consulta.areaId)),
    [datos, consulta.areaId]
  );

  // "/hon" al inicio del texto sugiere plantillas por atajo
  const textoAtajo = /^\/[a-z0-9-]*$/.test(cuerpo.trim()) ? cuerpo.trim() : null;
  const sugeridas = textoAtajo ? disponibles.filter((p) => p.atajo?.startsWith(textoAtajo)) : [];

  const usarPlantilla = async (p) => {
    setCargandoPlantilla(true);
    try {
      const r = await apiPlantillas.previsualizar(p.id, consulta.id);
      setPlantillaId(p.id);
      setAsunto(r.asunto);
      setCuerpo(r.cuerpo);
      setInterno(false);
      setSugerencia(null);
    } catch (err) {
      toast.error(mensajeError(err));
    } finally {
      setCargandoPlantilla(false);
    }
  };

  const usarSugerencia = (r) => {
    setPlantillaId(null);
    setAsunto(r.asunto);
    setCuerpo(r.cuerpo);
    setSugerencia(r);
  };

  const enviar = async (e) => {
    e.preventDefault();
    if (!cuerpo.trim()) return;
    setEnviando(true);
    try {
      const r = await apiConsultas.enviarMensaje(consulta.id, {
        cuerpo,
        esInterno: interno,
        ...(plantillaId && !interno ? { plantillaId } : {}),
        ...(asunto && !interno ? { asunto } : {}),
      });
      if (r.emailEnviado === false) toast.error(r.message); else toast.success(r.message);
      setCuerpo('');
      setAsunto('');
      setPlantillaId(null);
      setSugerencia(null);
      onEnviado?.(r);
    } catch (err) {
      toast.error(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  const atajo = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') enviar(e);
    if (e.key === 'Tab' && sugeridas.length) {
      e.preventDefault();
      usarPlantilla(sugeridas[0]);
    }
  };

  return (
    <form onSubmit={enviar} className={clsx('card p-4', interno && 'border-warning-300 bg-warning-50/40')}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-secondary-800">Plantillas:</span>
        {disponibles.slice(0, 8).map((p) => (
          <button key={p.id} type="button" onClick={() => usarPlantilla(p)} disabled={cargandoPlantilla}
            className={clsx('rounded-full border px-3 py-1 text-xs', plantillaId === p.id ? 'border-primary-600 bg-primary-50 text-primary-800' : 'border-secondary-300 text-secondary-700 hover:bg-secondary-50')}
            title={`${TIPOS[p.tipo] || p.tipo}${p.atajo ? ` · ${p.atajo}` : ''}`}>
            {p.titulo}
          </button>
        ))}
        {disponibles.length > 8 && (
          <select className="input w-auto py-1 text-xs" value="" onChange={(e) => { const p = disponibles.find((x) => String(x.id) === e.target.value); if (p) usarPlantilla(p); }} aria-label="Más plantillas">
            <option value="">Más…</option>
            {disponibles.slice(8).map((p) => <option key={p.id} value={p.id}>{p.titulo}</option>)}
          </select>
        )}
        {cargandoPlantilla && <Spinner className="h-4 w-4" />}
      </div>

      {conIA && !interno && <SugerirRespuestaIA consultaId={consulta.id} hayTexto={!!cuerpo.trim()} onSugerencia={usarSugerencia} />}
      {sugerencia && !interno && <div className="mt-3"><AvisosIA revisar={sugerencia.revisar} enviado={sugerencia.enviado} /></div>}

      {!interno && (
        <div className="mt-3">
          <label htmlFor="asunto" className="sr-only">Asunto</label>
          <input id="asunto" className="input" placeholder={`Asunto (por defecto: Respuesta a tu consulta ${consulta.codigo})`} value={asunto} onChange={(e) => setAsunto(e.target.value)} maxLength={200} />
        </div>
      )}
      <div className="relative mt-3">
        <label htmlFor="cuerpo" className="sr-only">Mensaje</label>
        <textarea id="cuerpo" rows={8} className="input" maxLength={10000}
          placeholder={interno ? 'Nota interna: solo la ve el equipo' : 'Escribe la respuesta o "/" para usar un atajo (Tab para elegir)'}
          value={cuerpo} onChange={(e) => { setCuerpo(e.target.value); if (!e.target.value) { setPlantillaId(null); setSugerencia(null); } }} onKeyDown={atajo} />
        {sugeridas.length > 0 && (
          <ul className="absolute left-2 top-10 z-10 w-72 rounded-lg border border-secondary-200 bg-white py-1 shadow-lg" role="listbox">
            {sugeridas.map((p) => (
              <li key={p.id}>
                <button type="button" className="flex w-full justify-between px-3 py-1.5 text-left text-sm hover:bg-secondary-50" onClick={() => usarPlantilla(p)}>
                  <span>{p.titulo}</span><span className="text-secondary-400">{p.atajo}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm text-secondary-700">
          <input type="checkbox" checked={interno} onChange={(e) => setInterno(e.target.checked)} /> Nota interna (no se envía al cliente)
        </label>
        <button type="submit" className={interno ? 'btn-secondary' : 'btn-primary'} disabled={enviando || !cuerpo.trim()}>
          {enviando && <Spinner className="h-4 w-4" />}{interno ? 'Guardar nota' : `Enviar a ${consulta.email}`}
        </button>
      </div>
      {datos?.variables && <p className="mt-2 text-xs text-secondary-400">Variables: {datos.variables.join(' ')}</p>}
    </form>
  );
}
