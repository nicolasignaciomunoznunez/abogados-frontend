import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';
import { consultas, cotizaciones, catalogo } from '../../services/estudio';
import { descargarBlob, mensajeError } from '../../services/api';
import { useCarga } from '../../hooks/useCarga';
import { useAuthStore, esAdmin } from '../../stores/authStore';
import { useConfirmacion } from '../../hooks/useConfirmacion';
import { ESTADOS_CONSULTA, URGENCIAS, ETIQUETA_TRANSICION } from '../../domain/consultas';
import { enlaceWhatsappCliente } from '../../domain/whatsapp';
import { useEstudioStore } from '../../stores/estudioStore';
import { ESTADOS_COTIZACION, textoPlanes } from '../../domain/cotizaciones';
import { formatearFechaHora, formatearBytes, formatearMonto, duracion } from '../../utils/formato';
import { Cargando, ErrorCarga, Insignia } from '../../components/ui/Basicos';
import DialogoConfirmacion from '../../components/ui/DialogoConfirmacion';
import Modal, { PieModal } from '../../components/ui/Modal';
import ReunionesConsulta from '../../components/panel/ReunionesConsulta';
import PlazoConsulta from '../../components/panel/PlazoConsulta';
import DiagnosticoConsulta from '../../components/panel/DiagnosticoConsulta';
import RedactorRespuesta from '../../components/panel/RedactorRespuesta';
import CotizacionIA from '../../components/panel/CotizacionIA';

const AUTOR = { abogado: 'Abogado', cliente: 'Cliente', sistema: 'Automático' };

export default function DetalleConsulta() {
  const { id } = useParams();
  const navegar = useNavigate();
  const usuario = useAuthStore((s) => s.usuario);
  const admin = esAdmin(usuario);
  const nombreEstudio = useEstudioStore((s) => s.estudio.nombre);
  const { datos, cargando, error, recargar, setDatos } = useCarga(() => consultas.obtener(id), [id]);
  const cots = useCarga(() => cotizaciones.listar({ consultaId: id, limite: 20 }), [id]);
  const equipo = useCarga(() => (admin ? catalogo.equipo() : Promise.resolve({ equipo: [] })), [admin]);
  const { confirmar, dialogo } = useConfirmacion();
  const [descartando, setDescartando] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [cotizandoIA, setCotizandoIA] = useState(false);

  if (cargando) return <Cargando />;
  if (error) return <ErrorCarga mensaje={error} onReintentar={recargar} />;
  const { consulta: c, mensajes, adjuntos, transicionesPermitidas, iaDisponible, diagnostico } = datos;
  const whatsapp = enlaceWhatsappCliente(c, nombreEstudio);
  const cerrada = ['cerrada_ganada', 'cerrada_perdida', 'descartada'].includes(c.estado);

  const accion = async (fn, exito) => {
    setOcupado(true);
    try {
      const r = await fn();
      toast.success(r.message || exito);
      await recargar({ silenciosa: true });
      return r;
    } catch (err) {
      toast.error(mensajeError(err));
      return null;
    } finally {
      setOcupado(false);
    }
  };

  const cambiarEstado = async (estado) => {
    if (estado.startsWith('cerrada') && !(await confirmar({ titulo: `¿${ETIQUETA_TRANSICION[estado]}?`, accion: ETIQUETA_TRANSICION[estado] }))) return;
    accion(() => consultas.cambiarEstado(c.id, estado), 'Estado actualizado');
  };

  const descartar = async (e) => {
    e.preventDefault();
    if (!motivo.trim()) return;
    const r = await accion(() => consultas.descartar(c.id, motivo.trim()), 'Consulta descartada');
    if (r) { setDescartando(false); setMotivo(''); }
  };

  const crearCotizacion = async () => {
    setOcupado(true);
    try {
      const r = await cotizaciones.crear({ consultaId: c.id, titulo: c.servicioNombre || `Honorarios ${c.areaNombre ? c.areaNombre.toLowerCase() : ''}`.trim() });
      toast.success('Cotización creada como borrador');
      navegar(`/panel/cotizaciones/${r.cotizacion.id}`);
    } catch (err) {
      toast.error(mensajeError(err));
      setOcupado(false);
    }
  };

  const abrirAdjunto = async (a) => {
    try {
      const blob = await descargarBlob(consultas.adjuntoUrl(c.id, a.id));
      const url = URL.createObjectURL(blob);
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = a.nombreOriginal;
      enlace.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (err) {
      toast.error(mensajeError(err, 'No se pudo descargar el adjunto'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link to="/panel" className="text-sm text-secondary-500 hover:text-primary-700">← Bandeja</Link>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-secondary-900">{c.nombre}</h1>
          <Insignia clase={ESTADOS_CONSULTA[c.estado]?.clase}>{ESTADOS_CONSULTA[c.estado]?.etiqueta}</Insignia>
          <span className="text-sm text-secondary-500">{c.codigo}</span>
        </div>
        <p className="mt-1 text-sm text-secondary-500">
          Recibida {formatearFechaHora(c.createdAt)}
          {c.primeraRespuestaAt ? ` · primera respuesta ${formatearFechaHora(c.primeraRespuestaAt)}` : ` · esperando hace ${duracion(c.minutosEspera)}`}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <article className="card p-4">
            <p className="text-xs text-secondary-500">Consulta del cliente · {c.tipo === 'cotizacion' ? 'pide cotización' : 'pide orientación'}</p>
            <p className="mt-1 whitespace-pre-line text-sm text-secondary-800">{c.descripcion}</p>
            {adjuntos.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2">
                {adjuntos.map((a) => (
                  <li key={a.id}>
                    <button type="button" onClick={() => abrirAdjunto(a)} className="rounded-lg border border-secondary-200 px-3 py-1.5 text-xs hover:bg-secondary-50">
                      📎 {a.nombreOriginal} <span className="text-secondary-400">({formatearBytes(a.tamanoBytes)})</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </article>

          {diagnostico && <DiagnosticoConsulta diagnostico={diagnostico} />}

          {mensajes.map((m) => (
            <article key={m.id} className={clsx('rounded-xl border p-4',
              m.esInterno ? 'border-warning-200 bg-warning-50' : m.tipoAutor === 'cliente' ? 'border-secondary-200 bg-white' : 'border-primary-100 bg-primary-50/60')}>
              <p className="text-xs text-secondary-500">
                {m.esInterno ? 'Nota interna' : AUTOR[m.tipoAutor]}{m.autorNombre ? ` · ${m.autorNombre}` : ''} · {formatearFechaHora(m.enviadoAt)}
              </p>
              <p className="mt-1 whitespace-pre-line text-sm text-secondary-800">{m.cuerpo}</p>
            </article>
          ))}

          {!cerrada && <RedactorRespuesta consulta={c} conIA={iaDisponible} onEnviado={(r) => { setDatos((d) => ({ ...d, consulta: { ...d.consulta, ...r.consulta } })); recargar({ silenciosa: true }); }} />}
        </div>

        <aside className="space-y-4">
          <PlazoConsulta consulta={c} accion={accion} ocupado={ocupado} confirmar={confirmar} />

          <section className="card p-4 text-sm">
            <h2 className="font-semibold text-secondary-900">Cliente</h2>
            <dl className="mt-2 space-y-1.5">
              <div><dt className="inline text-secondary-500">Email: </dt><dd className="inline"><a href={`mailto:${c.email}`} className="text-primary-700 hover:underline">{c.email}</a></dd></div>
              {c.telefono && <div><dt className="inline text-secondary-500">Teléfono: </dt><dd className="inline"><a href={`tel:${c.telefono}`} className="text-primary-700">{c.telefono}</a></dd></div>}
              {c.rut && <div><dt className="inline text-secondary-500">RUT: </dt><dd className="inline">{c.rut}</dd></div>}
              {c.comuna && <div><dt className="inline text-secondary-500">Comuna: </dt><dd className="inline">{c.comuna}</dd></div>}
              <div><dt className="inline text-secondary-500">Área: </dt><dd className="inline">{c.areaNombre || 'Sin área'}</dd></div>
              <div><dt className="inline text-secondary-500">Servicio: </dt><dd className="inline">{c.servicioNombre || '-'}</dd></div>
              <div><dt className="inline text-secondary-500">Urgencia: </dt><dd className={clsx('inline', URGENCIAS[c.urgencia]?.clase)}>{URGENCIAS[c.urgencia]?.etiqueta}</dd></div>
              {c.motivoDescarte && <div><dt className="inline text-secondary-500">Motivo de descarte: </dt><dd className="inline">{c.motivoDescarte}</dd></div>}
            </dl>
            {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-whatsapp mt-3 w-full">Escribir por WhatsApp</a>}
            {c.telefono && c.estado === 'nueva' && <p className="mt-2 text-xs text-secondary-500">Si lo contactas por teléfono o WhatsApp, usa &quot;{ETIQUETA_TRANSICION.respondida}&quot; para sacarla de las pendientes.</p>}
          </section>

          <section className="card p-4 text-sm">
            <h2 className="font-semibold text-secondary-900">Asignada a</h2>
            {admin ? (
              <select className="input mt-2" value={c.abogadoAsignadoId || ''} disabled={ocupado}
                onChange={(e) => e.target.value && accion(() => consultas.asignar(c.id, Number(e.target.value)), 'Consulta reasignada')}>
                <option value="">Sin asignar</option>
                {(equipo.datos?.equipo || []).filter((u) => u.activo).map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}
              </select>
            ) : <p className="mt-1">{c.abogadoNombre || 'Sin asignar'}</p>}
          </section>

          <section className="card p-4 text-sm">
            <h2 className="font-semibold text-secondary-900">Cotizaciones</h2>
            {cots.datos?.cotizaciones?.length ? (
              <ul className="mt-2 space-y-2">
                {cots.datos.cotizaciones.map((q) => (
                  <li key={q.id}>
                    <Link to={`/panel/cotizaciones/${q.id}`} className="flex items-center justify-between gap-2 rounded-lg border border-secondary-200 px-3 py-2 hover:bg-secondary-50">
                      <span><span className="font-medium">{q.codigo}</span> <span className="text-secondary-500">v{q.version}</span><br /><span className="text-xs">{formatearMonto(q.total, q.moneda)}{textoPlanes(q) && ` · ${textoPlanes(q)}`}</span></span>
                      <Insignia clase={ESTADOS_COTIZACION[q.estado]?.clase}>{ESTADOS_COTIZACION[q.estado]?.etiqueta}</Insignia>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-1 text-secondary-500">Todavía no hay cotizaciones.</p>}
            {!cerrada && <button type="button" className="btn-acento mt-3 w-full" onClick={crearCotizacion} disabled={ocupado}>Crear cotización</button>}
            {!cerrada && iaDisponible && <button type="button" className="btn-secondary mt-2 w-full" onClick={() => setCotizandoIA(true)} disabled={ocupado}>Sugerir cotización con IA</button>}
          </section>

          <ReunionesConsulta consultaId={c.id} />

          {(transicionesPermitidas.length > 0 || !cerrada) && (
            <section className="card space-y-2 p-4 text-sm">
              <h2 className="font-semibold text-secondary-900">Estado</h2>
              {transicionesPermitidas.filter((e) => e !== 'descartada').map((e) => (
                <button key={e} type="button" className="btn-secondary w-full" disabled={ocupado} onClick={() => cambiarEstado(e)}>{ETIQUETA_TRANSICION[e] || e}</button>
              ))}
              {!cerrada && <button type="button" className="btn-ghost w-full text-error-700" onClick={() => setDescartando(true)}>Descartar consulta</button>}
            </section>
          )}
        </aside>
      </div>

      <Modal abierto={descartando} onCerrar={() => setDescartando(false)} titulo="Descartar consulta" ancho="sm"
        pie={<PieModal onCancelar={() => setDescartando(false)} deshabilitado={ocupado}><button type="submit" form="form-descartar" className="btn-danger" disabled={ocupado || !motivo.trim()}>Descartar</button></PieModal>}>
        <form id="form-descartar" onSubmit={descartar}>
          <label htmlFor="motivo" className="etiqueta">Motivo (spam, fuera de área, duplicada...)</label>
          <textarea id="motivo" rows={3} className="input" value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={300} data-autofocus />
        </form>
      </Modal>
      {cotizandoIA && <CotizacionIA consultaId={c.id} onCerrar={() => setCotizandoIA(false)} />}
      <DialogoConfirmacion {...dialogo} />
    </div>
  );
}
