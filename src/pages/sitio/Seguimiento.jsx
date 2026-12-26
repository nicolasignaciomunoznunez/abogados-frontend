import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { clsx } from 'clsx';
import { publico } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import { useCarga } from '../../hooks/useCarga';
import { useEstudioStore } from '../../stores/estudioStore';
import { ESTADO_PARA_CLIENTE } from '../../domain/consultas';
import { formatearFechaHora, formatearBytes } from '../../utils/formato';
import { Cargando, ErrorCarga } from '../../components/ui/Basicos';
import Spinner from '../../components/ui/Spinner';
import BotonWhatsapp from '../../components/sitio/BotonWhatsapp';

const CERRADAS = ['cerrada_perdida', 'descartada'];

export default function Seguimiento() {
  const { codigo } = useParams();
  const [params] = useSearchParams();
  const t = params.get('t') || '';
  const agendaDisponible = useEstudioStore((s) => s.estudio.agendaDisponible);
  const { datos, cargando, error, recargar } = useCarga(() => publico.seguimiento(codigo, t), [codigo, t]);

  if (cargando) return <Cargando />;
  if (error) {
    return (
      <div className="contenedor max-w-2xl py-16">
        <ErrorCarga mensaje={error} />
        <p className="mt-4 text-center text-sm text-secondary-500">Usa el link del correo de confirmación. ¿No lo tienes? <Link to="/cotizar" className="text-primary-700 underline">Escríbenos de nuevo</Link>.</p>
      </div>
    );
  }
  const { consulta, mensajes, adjuntos } = datos;

  return (
    <div className="contenedor max-w-3xl py-12">
      <p className="text-sm text-secondary-500">Consulta {consulta.codigo}</p>
      <h1 className="font-heading text-3xl font-semibold text-primary-900">Hola, {consulta.nombre.split(' ')[0]}</h1>
      <div className="mt-4 card p-5">
        <p className="text-sm text-secondary-500">Estado</p>
        <p className="text-lg font-semibold text-secondary-900">{ESTADO_PARA_CLIENTE[consulta.estado] || consulta.estado}</p>
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
          <div><dt className="text-secondary-500">Área</dt><dd>{consulta.area || 'Por asignar'}</dd></div>
          <div><dt className="text-secondary-500">Servicio</dt><dd>{consulta.servicio || '-'}</dd></div>
          <div><dt className="text-secondary-500">Abogado</dt><dd>{consulta.abogado || 'Por asignar'}</dd></div>
        </dl>
        {agendaDisponible && !CERRADAS.includes(consulta.estado) && (
          <Link to={`/agendar?consulta=${encodeURIComponent(codigo)}&t=${encodeURIComponent(t)}`} className="btn-secondary mt-4">Agendar una reunión</Link>
        )}
      </div>

      <h2 className="mt-8 font-heading text-xl font-semibold text-primary-900">Conversación</h2>
      <ol className="mt-4 space-y-4">
        <li className="card p-4">
          <p className="text-xs text-secondary-500">Tú · {formatearFechaHora(consulta.createdAt)}</p>
          <p className="mt-1 whitespace-pre-line text-sm text-secondary-800">{consulta.descripcion}</p>
          {adjuntos.length > 0 && <p className="mt-2 text-xs text-secondary-500">Adjuntos: {adjuntos.map((a) => `${a.nombre} (${formatearBytes(a.tamanoBytes)})`).join(', ')}</p>}
        </li>
        {mensajes.map((m) => (
          <li key={m.id} className={clsx('rounded-xl border p-4', m.tipoAutor === 'cliente' ? 'border-secondary-200 bg-white' : 'border-primary-100 bg-primary-50')}>
            <p className="text-xs text-secondary-500">
              {m.tipoAutor === 'abogado' ? m.autor : m.tipoAutor === 'cliente' ? 'Tú' : 'Mensaje automático'} · {formatearFechaHora(m.enviadoAt)}
            </p>
            <p className="mt-1 whitespace-pre-line text-sm text-secondary-800">{m.cuerpo}</p>
          </li>
        ))}
      </ol>
      {!CERRADAS.includes(consulta.estado) && <EscribirMensaje codigo={codigo} t={t} onEnviado={() => recargar({ silenciosa: true })} />}
      <BotonWhatsapp codigo={consulta.codigo} className="mt-3" />
    </div>
  );
}

function EscribirMensaje({ codigo, t, onEnviado }) {
  const [cuerpo, setCuerpo] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState(null); // { ok, texto }

  const enviar = async (e) => {
    e.preventDefault();
    if (!cuerpo.trim()) return;
    setEnviando(true);
    setAviso(null);
    try {
      const r = await publico.escribirMensaje(codigo, t, cuerpo.trim());
      setCuerpo('');
      setAviso({ ok: true, texto: r.message });
      onEnviado();
    } catch (err) {
      setAviso({ ok: false, texto: mensajeError(err, 'No pudimos enviar tu mensaje. Intenta nuevamente.') });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="card mt-6 p-4">
      <label htmlFor="mensaje" className="etiqueta">Responder o agregar información</label>
      <textarea id="mensaje" rows={4} maxLength={5000} className="input" value={cuerpo} onChange={(e) => setCuerpo(e.target.value)} />
      {aviso && <p role={aviso.ok ? 'status' : 'alert'} className={clsx('mt-2 text-sm', aviso.ok ? 'text-success-700' : 'text-error-700')}>{aviso.texto}</p>}
      <button type="submit" className="btn-primary mt-3" disabled={enviando || !cuerpo.trim()}>
        {enviando && <Spinner className="h-4 w-4" />}Enviar mensaje
      </button>
    </form>
  );
}
