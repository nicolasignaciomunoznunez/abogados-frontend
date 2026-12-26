import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';
import { publico } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import { useCarga } from '../../hooks/useCarga';
import { validarPasoConsulta } from '../../domain/consultas';
import { MODALIDADES, fechaReunion } from '../../domain/reuniones';
import { Cargando, ErrorCarga, EstadoVacio } from '../../components/ui/Basicos';
import SelectorHora from '../../components/SelectorHora';
import Campo from '../../components/ui/Campo';
import Spinner from '../../components/ui/Spinner';

const Opcion = ({ activa, onClick, titulo, detalle }) => (
  <button type="button" aria-pressed={activa} onClick={onClick}
    className={clsx('card p-4 text-left hover:border-primary-400', activa && 'border-primary-600 ring-2 ring-primary-600/20')}>
    <span className="block font-medium text-secondary-900">{titulo}</span>
    {detalle && <span className="block text-sm text-secondary-500">{detalle}</span>}
  </button>
);

// Con ?consulta= y &t= (link de seguimiento o del correo) no se piden los datos de contacto
export default function Agendar() {
  const [params] = useSearchParams();
  const consulta = params.get('consulta');
  const t = params.get('t') || '';
  const inicial = useCarga(async () => {
    const [{ abogados }, seguimiento] = await Promise.all([
      publico.abogadosAgenda(),
      consulta ? publico.seguimiento(consulta, t) : null,
    ]);
    return { abogados, caso: seguimiento?.consulta || null };
  }, [consulta, t]);

  if (inicial.cargando) return <Cargando />;
  if (inicial.error) return <div className="contenedor max-w-2xl py-16"><ErrorCarga mensaje={inicial.error} onReintentar={inicial.recargar} /></div>;
  const { abogados, caso } = inicial.datos;

  return (
    <div className="contenedor max-w-3xl py-12">
      <h1 className="font-heading text-4xl font-semibold text-primary-900">Agenda una reunión</h1>
      <p className="mt-2 text-secondary-600">
        {caso ? `Conversemos sobre tu consulta ${caso.codigo}.` : 'Elige la hora que más te acomode, sin crear cuenta.'}
      </p>
      <div className="mt-8">
        {abogados.length
          ? <Reserva abogados={abogados} caso={caso} acceso={caso && { consulta, t }} />
          : <EstadoVacio titulo="Por ahora no hay horas en línea" descripcion="Cuéntanos tu caso y te contactamos para coordinar." accion={<Link to="/cotizar" className="btn-primary">Contar mi caso</Link>} />}
      </div>
    </div>
  );
}

function Reserva({ abogados, caso, acceso }) {
  const navegar = useNavigate();
  const modalidades = Object.keys(MODALIDADES).filter((m) => abogados.some((a) => a.modalidades.includes(m)));
  const [modalidad, setModalidad] = useState(modalidades[0]);
  // Si la consulta ya tiene abogado y recibe reservas, parte con esa persona
  const asignado = caso?.abogadoId && abogados.find((a) => a.id === caso.abogadoId && a.modalidades.includes(modalidades[0]));
  const [abogadoId, setAbogadoId] = useState(asignado ? asignado.id : null);
  const [hora, setHora] = useState(null);
  const [datos, setDatos] = useState({ nombre: '', email: '', telefono: '', motivo: '', consentimientoDatos: false, sitioWeb: '' });
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState(null);

  const horas = useCarga(() => publico.horasAgenda({ modalidad, ...(abogadoId ? { abogadoId } : {}) }), [modalidad, abogadoId]);
  const disponibles = abogados.filter((a) => a.modalidades.includes(modalidad));
  const elegido = abogados.find((a) => a.id === (hora?.abogadoId ?? abogadoId));

  const elegirModalidad = (m) => {
    setModalidad(m);
    setHora(null);
    if (abogadoId && !abogados.find((a) => a.id === abogadoId).modalidades.includes(m)) setAbogadoId(null);
  };
  const elegirAbogado = (id) => { setAbogadoId(id); setHora(null); };

  const cambiar = (campo) => (e) => {
    const valor = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setDatos((d) => ({ ...d, [campo]: valor }));
    setErrores((er) => ({ ...er, [campo]: undefined }));
  };

  const enviar = async (e) => {
    e.preventDefault();
    // Con consulta, nombre y email ya están: solo se pide el consentimiento
    const err = validarPasoConsulta('datos', caso ? { nombre: caso.nombre, email: 'ok@ok.cl', consentimientoDatos: datos.consentimientoDatos } : datos);
    setErrores(err);
    if (Object.keys(err).length) {
      document.getElementById(Object.keys(err)[0])?.focus();
      return;
    }
    setEnviando(true);
    setErrorEnvio(null);
    try {
      const r = await publico.agendar({ ...datos, ...(acceso || {}), modalidad, abogadoId: hora.abogadoId, inicio: hora.inicio });
      if (!r.acceso) return;
      toast.success('Tu reunión quedó agendada');
      navegar(`/reunion/${r.acceso.codigo}?t=${r.acceso.token}`, { replace: true });
    } catch (error) {
      setErrorEnvio(mensajeError(error, 'No pudimos agendar. Intenta nuevamente.'));
      if (error.response?.data?.code === 'HORA_OCUPADA') {
        setHora(null);
        horas.recargar({ silenciosa: true });
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="space-y-8">
      {modalidades.length > 1 && (
        <fieldset>
          <legend className="font-heading text-xl font-semibold text-secondary-900">¿Cómo prefieres reunirte?</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {modalidades.map((m) => <Opcion key={m} activa={m === modalidad} onClick={() => elegirModalidad(m)} titulo={MODALIDADES[m]} />)}
          </div>
        </fieldset>
      )}

      {disponibles.length > 1 && (
        <fieldset>
          <legend className="font-heading text-xl font-semibold text-secondary-900">¿Con quién?</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Opcion activa={!abogadoId} onClick={() => elegirAbogado(null)} titulo="Primera hora disponible" detalle="Con cualquier abogado del equipo" />
            {disponibles.map((a) => <Opcion key={a.id} activa={a.id === abogadoId} onClick={() => elegirAbogado(a.id)} titulo={a.nombre} detalle={a.cargo} />)}
          </div>
        </fieldset>
      )}

      <section>
        <h2 className="font-heading text-xl font-semibold text-secondary-900">Día y hora</h2>
        <p className="mb-3 text-sm text-secondary-500">
          {modalidades.length === 1 && `${MODALIDADES[modalidad]}. `}
          {disponibles.length === 1 && `Con ${disponibles[0].nombre}, ${disponibles[0].duracionMinutos} minutos.`}
        </p>
        {errorEnvio && !hora && <p role="alert" className="mb-3 rounded-lg bg-error-50 px-4 py-3 text-sm text-error-700">{errorEnvio}</p>}
        {horas.cargando ? <Cargando texto="Buscando horas..." /> : horas.error ? <ErrorCarga mensaje={horas.error} onReintentar={horas.recargar} />
          : horas.datos.dias.length ? <SelectorHora dias={horas.datos.dias} valor={hora} onElegir={(h) => { setHora(h); setErrorEnvio(null); }} />
            : <EstadoVacio titulo="No quedan horas disponibles" descripcion="Prueba con otra modalidad u otro abogado, o cuéntanos tu caso y coordinamos." accion={<Link to="/cotizar" className="btn-secondary">Contar mi caso</Link>} />}
      </section>

      {hora && (
        <form onSubmit={enviar} noValidate className="space-y-5 border-t border-secondary-200 pt-8">
          <div className="rounded-lg bg-primary-50 px-4 py-3 text-sm text-primary-900">
            <p className="font-semibold">{fechaReunion(hora.inicio)}</p>
            <p>{MODALIDADES[modalidad]} con {elegido?.nombre}, {elegido?.duracionMinutos} minutos{modalidad === 'presencial' && elegido?.direccion ? `. ${elegido.direccion}` : ''}</p>
          </div>
          {!caso && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo id="nombre" etiqueta="Nombre completo" error={errores.nombre}>
                <input id="nombre" autoComplete="name" maxLength={120} className={clsx('input', errores.nombre && 'input-error')} value={datos.nombre} onChange={cambiar('nombre')} />
              </Campo>
              <Campo id="email" etiqueta="Email" error={errores.email} ayuda="Aquí te llegan la confirmación y el recordatorio">
                <input id="email" type="email" autoComplete="email" maxLength={150} className={clsx('input', errores.email && 'input-error')} value={datos.email} onChange={cambiar('email')} />
              </Campo>
              <Campo id="telefono" etiqueta="Teléfono" opcional>
                <input id="telefono" type="tel" autoComplete="tel" maxLength={30} className="input" value={datos.telefono} onChange={cambiar('telefono')} />
              </Campo>
            </div>
          )}
          <Campo id="motivo" etiqueta="¿Qué te gustaría conversar?" opcional>
            <textarea id="motivo" rows={3} maxLength={1000} className="input" value={datos.motivo} onChange={cambiar('motivo')} />
          </Campo>
          {/* Trampa para bots: invisible para personas */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
            <label htmlFor="sitioWeb">Sitio web</label>
            <input id="sitioWeb" tabIndex={-1} autoComplete="off" value={datos.sitioWeb} onChange={cambiar('sitioWeb')} />
          </div>
          <div>
            <label className="flex items-start gap-2 text-sm text-secondary-700">
              <input id="consentimientoDatos" type="checkbox" className="mt-1" checked={datos.consentimientoDatos} onChange={cambiar('consentimientoDatos')} />
              Acepto que el estudio use mis datos solo para coordinar esta reunión y atender mi caso (Ley 19.628).
            </label>
            {errores.consentimientoDatos && <p className="mt-1 text-sm text-error-600">Debes aceptar para poder agendar</p>}
          </div>
          {errorEnvio && <p role="alert" className="rounded-lg bg-error-50 px-4 py-3 text-sm text-error-700">{errorEnvio}</p>}
          <button type="submit" className="btn-acento w-full sm:w-auto" disabled={enviando}>
            {enviando && <Spinner />}Confirmar reunión
          </button>
        </form>
      )}
    </div>
  );
}
