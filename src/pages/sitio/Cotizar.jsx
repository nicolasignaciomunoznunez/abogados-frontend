import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { clsx } from 'clsx';
import { publico } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import { useEstudioStore } from '../../stores/estudioStore';
import { validarPasoConsulta, URGENCIAS } from '../../domain/consultas';
import LineaDescuento from '../../components/sitio/LineaDescuento';
import { CONDICION_DESCUENTO, precioServicio, tieneOferta } from '../../domain/cotizaciones';
import { formatearMonto, formatearBytes } from '../../utils/formato';
import Campo from '../../components/ui/Campo';
import Spinner from '../../components/ui/Spinner';
import { Cargando } from '../../components/ui/Basicos';
import BotonWhatsapp from '../../components/sitio/BotonWhatsapp';

const PASOS = [
  { id: 'area', titulo: 'Área' },
  { id: 'servicio', titulo: 'Servicio' },
  { id: 'caso', titulo: 'Tu caso' },
  { id: 'datos', titulo: 'Tus datos' },
];
const MAX_ARCHIVOS = 5;
const MAX_MB = 10;
const EXTENSIONES = '.pdf,.jpg,.jpeg,.png,.webp,.doc,.docx';

export default function Cotizar() {
  const [params] = useSearchParams();
  const { state } = useLocation(); // las calculadoras y el diagnóstico mandan aquí su resumen
  const { areas, estudio } = useEstudioStore();
  const [servicios, setServicios] = useState(null);
  const [paso, setPaso] = useState(0);
  const [errores, setErrores] = useState({});
  const [archivos, setArchivos] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState(null);
  const [resultado, setResultado] = useState(null);
  const [datos, setDatos] = useState({
    areaSlug: params.get('area') || '',
    servicioId: params.get('servicio') || '',
    tipo: 'cotizacion',
    descripcion: state?.descripcion || '',
    urgencia: state?.urgencia || 'media',
    nombre: '',
    email: '',
    telefono: '',
    rut: '',
    comuna: '',
    consentimientoDatos: false,
    sitioWeb: '',
  });

  // Todos los servicios públicos: sirven para saltar pasos cuando llega ?servicio=
  useEffect(() => {
    publico.servicios().then((r) => setServicios(r.servicios)).catch(() => setServicios([]));
  }, []);

  useEffect(() => {
    if (!servicios) return;
    const s = servicios.find((x) => String(x.id) === String(datos.servicioId));
    if (s && paso === 0) {
      setDatos((d) => ({ ...d, areaSlug: s.areaSlug }));
      setPaso(2);
    } else if (datos.areaSlug && paso === 0 && areas.some((a) => a.slug === datos.areaSlug)) {
      setPaso(1);
    }
    // solo al cargar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [servicios, areas.length]);

  const cambiar = (campo) => (e) => {
    const valor = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setDatos((d) => ({ ...d, [campo]: valor }));
    setErrores((er) => ({ ...er, [campo]: undefined }));
  };

  const serviciosArea = useMemo(() => (servicios || []).filter((s) => s.areaSlug === datos.areaSlug), [servicios, datos.areaSlug]);
  const area = areas.find((a) => a.slug === datos.areaSlug);
  const servicio = servicios?.find((s) => String(s.id) === String(datos.servicioId));

  const elegirArea = (slug) => {
    setDatos((d) => ({ ...d, areaSlug: slug, servicioId: d.areaSlug === slug ? d.servicioId : '' }));
    setPaso(1);
  };
  const elegirServicio = (id) => {
    setDatos((d) => ({ ...d, servicioId: id ? String(id) : '' }));
    setPaso(2);
  };

  const siguiente = (e) => {
    e.preventDefault();
    const err = validarPasoConsulta(PASOS[paso].id, datos);
    setErrores(err);
    if (Object.keys(err).length) {
      document.getElementById(Object.keys(err)[0])?.focus();
      return;
    }
    if (PASOS[paso].id === 'datos') enviar();
    else setPaso(paso + 1);
  };

  const agregarArchivos = (e) => {
    const nuevos = Array.from(e.target.files || []);
    e.target.value = '';
    const grandes = nuevos.filter((f) => f.size > MAX_MB * 1024 * 1024);
    if (grandes.length) setErrores((er) => ({ ...er, adjuntos: `Cada archivo puede pesar como máximo ${MAX_MB} MB` }));
    const validos = nuevos.filter((f) => f.size <= MAX_MB * 1024 * 1024);
    setArchivos((a) => [...a, ...validos].slice(0, MAX_ARCHIVOS));
  };

  const enviar = async () => {
    setEnviando(true);
    setErrorEnvio(null);
    const fd = new FormData();
    const campos = { ...datos, consentimientoDatos: datos.consentimientoDatos ? '1' : '0' };
    delete campos.areaSlug;
    if (datos.areaSlug) fd.append('area', datos.areaSlug);
    if (params.get('busqueda')) fd.append('busquedaId', params.get('busqueda'));
    fd.append('origen', params.get('origen') || 'web');
    for (const [k, v] of Object.entries(campos)) if (v !== '' && v !== null) fd.append(k, v);
    if (state?.diagnostico) fd.append('diagnostico', JSON.stringify(state.diagnostico));
    archivos.forEach((f) => fd.append('adjuntos', f));
    try {
      setResultado(await publico.enviarConsulta(fd));
      window.scrollTo(0, 0);
    } catch (err) {
      setErrorEnvio(mensajeError(err, 'No pudimos enviar tu consulta. Intenta nuevamente.'));
    } finally {
      setEnviando(false);
    }
  };

  if (resultado) {
    const { codigo, token } = resultado.seguimiento;
    const fallidos = resultado.adjuntosFallidos || [];
    return (
      <div className="contenedor max-w-2xl py-16 text-center">
        <span aria-hidden="true" className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-100 text-2xl text-success-700">✓</span>
        <h1 className="mt-4 font-heading text-3xl font-semibold text-primary-900">Recibimos tu consulta</h1>
        <p className="mt-2 text-secondary-600">
          Tu código es <strong className="text-secondary-900">{codigo}</strong>. Te enviamos un correo de confirmación
          y un abogado te responderá dentro de {estudio.horasRespuesta} horas hábiles.
          {' '}Si no ves el correo en unos minutos, revisa la carpeta de spam.
        </p>
        {fallidos.length > 0 && (
          <p role="alert" className="mt-4 rounded-lg bg-error-50 px-4 py-3 text-sm text-error-700">
            Tu consulta quedó registrada, pero no pudimos guardar: {fallidos.join(', ')}. Avísale al abogado
            desde la página de tu consulta y te dirá cómo enviarlo.
          </p>
        )}
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to={`/seguimiento/${codigo}?t=${token}`} className="btn-primary">Ver el estado de mi consulta</Link>
          {estudio.agendaDisponible && <Link to={`/agendar?consulta=${codigo}&t=${token}`} className="btn-secondary">Agendar una reunión</Link>}
          <BotonWhatsapp codigo={codigo} texto="Seguir por WhatsApp" />
        </div>
        <p className="mt-3 text-xs text-secondary-500">Guarda este link o usa el del correo para revisar tu consulta sin crear cuenta.</p>
      </div>
    );
  }


  return (
    <div className="contenedor max-w-3xl py-12">
      <h1 className="font-heading text-4xl font-semibold text-primary-900">Cotiza tu caso</h1>
      <p className="mt-2 text-secondary-600">Sin crear cuenta y sin compromiso. Te respondemos en menos de {estudio.horasRespuesta} horas hábiles.</p>
      <BotonWhatsapp texto="¿Prefieres WhatsApp? Escríbenos" className="mt-4" />

      {!servicios ? <Cargando /> : (<>
      <ol className="mt-8 flex gap-2" aria-label="Pasos">
        {PASOS.map((p, i) => (
          <li key={p.id} className="flex-1">
            <button
              type="button"
              disabled={i > paso}
              onClick={() => setPaso(i)}
              aria-current={i === paso ? 'step' : undefined}
              className={clsx('w-full border-t-4 pt-2 text-left text-xs font-medium sm:text-sm',
                i < paso ? 'border-primary-600 text-primary-700' : i === paso ? 'border-acento-500 text-secondary-900' : 'border-secondary-200 text-secondary-400')}
            >
              {i + 1}. {p.titulo}
            </button>
          </li>
        ))}
      </ol>

      <div className="mt-8">
        {paso === 0 && (
          <fieldset>
            <legend className="font-heading text-xl font-semibold text-secondary-900">¿De qué área es tu caso?</legend>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {areas.map((a) => (
                <button key={a.id} type="button" onClick={() => elegirArea(a.slug)}
                  className={clsx('card p-4 text-left hover:border-primary-400', datos.areaSlug === a.slug && 'border-primary-600 ring-2 ring-primary-600/20')}>
                  <span className="font-medium text-secondary-900">{a.nombre}</span>
                </button>
              ))}
              <button type="button" onClick={() => elegirArea('')} className="card p-4 text-left hover:border-primary-400">
                <span className="font-medium text-secondary-900">No sé / otra</span>
                <span className="block text-sm text-secondary-500">Un abogado lo deriva al área correcta</span>
              </button>
            </div>
          </fieldset>
        )}

        {paso === 1 && (
          <fieldset>
            <legend className="font-heading text-xl font-semibold text-secondary-900">¿Qué necesitas{area ? ` en ${area.nombre.toLowerCase()}` : ''}?</legend>
            <div className="mt-4 grid gap-3">
              {serviciosArea.map((s) => (
                <button key={s.id} type="button" onClick={() => elegirServicio(s.id)}
                  className={clsx('card flex flex-col p-4 text-left hover:border-primary-400 sm:flex-row sm:items-center sm:justify-between',
                    String(datos.servicioId) === String(s.id) && 'border-primary-600 ring-2 ring-primary-600/20')}>
                  <span>
                    <span className="font-medium text-secondary-900">{s.nombre}</span>
                    {s.duracionEstimada && <span className="block text-sm text-secondary-500">Tiempo estimado: {s.duracionEstimada}</span>}
                  </span>
                  <span className="mt-1 text-sm font-semibold text-primary-800 sm:mt-0 sm:text-right">{precioServicio(s, formatearMonto)}<LineaDescuento servicio={s} /></span>
                </button>
              ))}
              <button type="button" onClick={() => elegirServicio(null)} className="card p-4 text-left hover:border-primary-400">
                <span className="font-medium text-secondary-900">Otro / no estoy seguro</span>
                <span className="block text-sm text-secondary-500">Cuéntanos tu caso y te orientamos</span>
              </button>
            </div>
            <p className="mt-3 text-sm text-secondary-500">Los tiempos son estimados: dependen del tribunal o servicio público y de cada caso.{serviciosArea.some(tieneOferta) && ` ${CONDICION_DESCUENTO}`}</p>
            <button type="button" className="btn-ghost mt-4" onClick={() => setPaso(0)}>← Cambiar área</button>
          </fieldset>
        )}

        {paso >= 2 && (
          <form onSubmit={siguiente} noValidate className="space-y-5">
            {(area || servicio) && (
              <p className="rounded-lg bg-secondary-50 px-4 py-3 text-sm text-secondary-700">
                {area?.nombre || 'Sin área'}{servicio ? ` · ${servicio.nombre}` : ''}
                <button type="button" className="ml-2 font-medium text-primary-700 hover:underline" onClick={() => setPaso(area ? 1 : 0)}>Cambiar</button>
              </p>
            )}

            {state?.diagnostico && <p className="text-sm text-secondary-600">Adjuntamos las respuestas de tu diagnóstico: el abogado las verá junto con tu caso.</p>}

            {paso === 2 && (
              <>
                <fieldset>
                  <legend className="etiqueta">¿Qué buscas?</legend>
                  <div className="flex flex-wrap gap-4 text-sm">
                    <label className="flex items-center gap-2"><input type="radio" name="tipo" value="cotizacion" checked={datos.tipo === 'cotizacion'} onChange={cambiar('tipo')} /> Una cotización de honorarios</label>
                    <label className="flex items-center gap-2"><input type="radio" name="tipo" value="consulta" checked={datos.tipo === 'consulta'} onChange={cambiar('tipo')} /> Solo orientación</label>
                  </div>
                </fieldset>
                <Campo id="descripcion" etiqueta="Cuéntanos tu caso" error={errores.descripcion} ayuda="Qué pasó, desde cuándo y qué te gustaría lograr. No incluyas claves ni datos bancarios.">
                  <textarea id="descripcion" rows={7} maxLength={5000} className={clsx('input', errores.descripcion && 'input-error')} value={datos.descripcion} onChange={cambiar('descripcion')} />
                </Campo>
                <fieldset>
                  <legend className="etiqueta">¿Qué tan urgente es?</legend>
                  <div className="flex flex-wrap gap-4 text-sm">
                    {Object.entries(URGENCIAS).map(([v, u]) => (
                      <label key={v} className="flex items-center gap-2"><input type="radio" name="urgencia" value={v} checked={datos.urgencia === v} onChange={cambiar('urgencia')} /> {u.etiqueta}</label>
                    ))}
                  </div>
                </fieldset>
                <div>
                  <span className="etiqueta">Documentos <span className="font-normal text-secondary-500">(opcional, hasta {MAX_ARCHIVOS}, máx. {MAX_MB} MB c/u)</span></span>
                  <label className="btn-secondary cursor-pointer">
                    Adjuntar archivos
                    <input type="file" multiple accept={EXTENSIONES} className="sr-only" onChange={agregarArchivos} disabled={archivos.length >= MAX_ARCHIVOS} />
                  </label>
                  {errores.adjuntos && <p className="mt-1 text-sm text-error-600">{errores.adjuntos}</p>}
                  {archivos.length > 0 && (
                    <ul className="mt-2 space-y-1 text-sm">
                      {archivos.map((f, i) => (
                        <li key={`${f.name}-${i}`} className="flex items-center gap-2">
                          <span className="truncate">{f.name}</span><span className="text-secondary-500">{formatearBytes(f.size)}</span>
                          <button type="button" className="text-error-600 hover:underline" onClick={() => setArchivos((a) => a.filter((_, j) => j !== i))}>Quitar</button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}

            {paso === 3 && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Campo id="nombre" etiqueta="Nombre completo" error={errores.nombre}>
                    <input id="nombre" autoComplete="name" maxLength={120} className={clsx('input', errores.nombre && 'input-error')} value={datos.nombre} onChange={cambiar('nombre')} />
                  </Campo>
                  <Campo id="email" etiqueta="Email" error={errores.email} ayuda="Aquí te llegan la respuesta y la cotización">
                    <input id="email" type="email" autoComplete="email" maxLength={150} className={clsx('input', errores.email && 'input-error')} value={datos.email} onChange={cambiar('email')} />
                  </Campo>
                  <Campo id="telefono" etiqueta="Teléfono o WhatsApp" opcional ayuda="Para contactarte más rápido">
                    <input id="telefono" type="tel" autoComplete="tel" maxLength={30} className="input" value={datos.telefono} onChange={cambiar('telefono')} />
                  </Campo>
                  <Campo id="rut" etiqueta="RUT" opcional error={errores.rut}>
                    <input id="rut" maxLength={12} className={clsx('input', errores.rut && 'input-error')} value={datos.rut} onChange={cambiar('rut')} placeholder="12.345.678-9" />
                  </Campo>
                  <Campo id="comuna" etiqueta="Comuna" opcional>
                    <input id="comuna" maxLength={80} className="input" value={datos.comuna} onChange={cambiar('comuna')} />
                  </Campo>
                </div>
                {/* Trampa para bots: invisible para personas */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
                  <label htmlFor="sitioWeb">Sitio web</label>
                  <input id="sitioWeb" tabIndex={-1} autoComplete="off" value={datos.sitioWeb} onChange={cambiar('sitioWeb')} />
                </div>
                <div>
                  <label className="flex items-start gap-2 text-sm text-secondary-700">
                    <input id="consentimientoDatos" type="checkbox" className="mt-1" checked={datos.consentimientoDatos} onChange={cambiar('consentimientoDatos')} />
                    Acepto que el estudio use mis datos solo para responder esta consulta y preparar una cotización (Ley 19.628).{state?.diagnostico && ' Esto incluye las respuestas de mi diagnóstico, que pueden tener datos sensibles, como salud, embarazo o afiliación sindical.'}
                  </label>
                  {errores.consentimientoDatos && <p className="mt-1 text-sm text-error-600">{errores.consentimientoDatos}</p>}
                </div>
                {errorEnvio && <p role="alert" className="rounded-lg bg-error-50 px-4 py-3 text-sm text-error-700">{errorEnvio}</p>}
              </>
            )}

            <div className="flex justify-between gap-3 pt-2">
              <button type="button" className="btn-secondary" onClick={() => setPaso(paso - 1)} disabled={enviando}>Atrás</button>
              <button type="submit" className="btn-acento" disabled={enviando}>
                {enviando && <Spinner className="h-4 w-4" />}
                {paso === 3 ? 'Enviar consulta' : 'Siguiente'}
              </button>
            </div>
          </form>
        )}
      </div>
      </>)}
    </div>
  );
}
