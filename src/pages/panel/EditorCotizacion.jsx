import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { casos, cotizaciones } from '../../services/estudio';
import { descargarBlob, mensajeError } from '../../services/api';
import { useCarga } from '../../hooks/useCarga';
import { useConfirmacion } from '../../hooks/useConfirmacion';
import { useEstudioStore } from '../../stores/estudioStore';
import {
  ESTADOS_COTIZACION, FORMAS_PAGO, EVENTOS, ESTADOS_FINALES, ESTADOS_ABIERTOS, ESTADOS_CON_NUEVA_VERSION,
  calcularTotales, sumaCuotas, repartirCuotas,
} from '../../domain/cotizaciones';
import { formatearMonto, formatearFecha, formatearFechaHora } from '../../utils/formato';
import { Cargando, ErrorCarga, Insignia } from '../../components/ui/Basicos';
import DialogoConfirmacion from '../../components/ui/DialogoConfirmacion';
import Modal, { PieModal } from '../../components/ui/Modal';
import Campo from '../../components/ui/Campo';
import Spinner from '../../components/ui/Spinner';
import AbonoPanel from '../../components/panel/AbonoPanel';
import ItemsCotizacion from '../../components/panel/ItemsCotizacion';

const CAMPOS = ['titulo', 'nombreCliente', 'emailCliente', 'rutCliente', 'descripcionCaso', 'moneda', 'formaPago', 'porcentajeLitis',
  'descuento', 'validezDias', 'gastosNoIncluidos', 'condiciones', 'notasInternas', 'areaId'];

const aFormulario = (c) => ({ id: c.id, ...Object.fromEntries(CAMPOS.map((k) => [k, c[k] ?? ''])) });

export default function EditorCotizacion() {
  const { id } = useParams();
  const navegar = useNavigate();
  const areas = useEstudioStore((s) => s.areas);
  const { datos, cargando, error, recargar } = useCarga(() => cotizaciones.obtener(id), [id]);
  const eventos = useCarga(() => cotizaciones.eventos(id), [id]);
  const { confirmar, dialogo } = useConfirmacion();
  const [form, setForm] = useState(null);
  const [items, setItems] = useState([]);
  const [cuotas, setCuotas] = useState([]);
  const [ocupado, setOcupado] = useState(false);
  const [pdf, setPdf] = useState(null);
  const [anulando, setAnulando] = useState(false);
  const [motivoAnular, setMotivoAnular] = useState('');
  const [nCuotas, setNCuotas] = useState(3);

  const c = datos?.cotizacion;
  const anterior = useRef(null);
  useEffect(() => {
    if (!c) return;
    // Al recargar se conservan los campos que el usuario está editando (distintos de la versión anterior)
    const previo = anterior.current ? aFormulario(anterior.current) : null;
    anterior.current = c;
    setForm((actual) => {
      const nuevo = aFormulario(c);
      if (!actual || !previo || previo.id !== nuevo.id) return nuevo;
      for (const k of CAMPOS) if (String(actual[k]) !== String(previo[k])) nuevo[k] = actual[k];
      return nuevo;
    });
    setItems(c.items.map((i) => ({ ...i })));
    setCuotas(c.cuotas.map((q) => ({ descripcion: q.descripcion || '', monto: q.monto, fechaEstimada: q.fechaEstimada || '' })));
  }, [c]);

  useEffect(() => () => { if (pdf) URL.revokeObjectURL(pdf); }, [pdf]);

  if (cargando || (c && !form)) return <Cargando />;
  if (error) return <ErrorCarga mensaje={error} onReintentar={recargar} />;

  const final = ESTADOS_FINALES.includes(c.estado);
  const moneda = form.moneda;
  const m = (v) => formatearMonto(v, moneda);
  const { subtotal, total } = calcularTotales(items, form.descuento, moneda);
  const usaCuotas = ['cuotas', 'mixto'].includes(form.formaPago);
  const usaLitis = ['cuota_litis', 'mixto'].includes(form.formaPago);
  const diferenciaCuotas = usaCuotas && cuotas.length ? Math.round((sumaCuotas(cuotas) - total) * 100) / 100 : 0;

  // Editar una enviada crea otra versión y anula el link: se pide confirmar una vez
  const puedeEditar = async () => {
    if (!ESTADOS_CON_NUEVA_VERSION.includes(c.estado)) return true;
    return confirmar({
      titulo: `¿Crear la versión ${c.version + 1}?`,
      mensaje: `La cotización está ${ESTADOS_COTIZACION[c.estado].etiqueta.toLowerCase()}. Al editarla vuelve a borrador, el link que tiene el cliente deja de funcionar y tendrás que enviarla de nuevo.`,
      accion: 'Crear nueva versión',
    });
  };

  const ejecutar = async (fn, { editar = true, silencioso = false } = {}) => {
    if (editar && !(await puedeEditar())) { setForm(aFormulario(c)); setItems(c.items.map((i) => ({ ...i }))); return null; }
    setOcupado(true);
    try {
      const r = await fn();
      if (!silencioso && r?.message) toast[r.message.includes('pero') || r.emailEnviado === false ? 'error' : 'success'](r.message);
      await recargar({ silenciosa: true });
      eventos.recargar({ silenciosa: true });
      return r;
    } catch (err) {
      toast.error(mensajeError(err));
      setForm(aFormulario(c));
      setItems(c.items.map((i) => ({ ...i })));
      return null;
    } finally {
      setOcupado(false);
    }
  };

  const cambiar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));
  const cambiarYGuardar = (campo) => (e) => {
    const valor = e.target.value;
    setForm((f) => ({ ...f, [campo]: valor }));
    guardarCabecera(null, { [campo]: valor });
  };

  // `extra` permite guardar al tiro un select recién cambiado (el estado aún no se actualiza)
  const guardarCabecera = (e, extra = {}) => {
    e?.preventDefault?.();
    const valores = { ...form, ...extra };
    const cambios = {};
    for (const k of CAMPOS) {
      const original = c[k] ?? '';
      if (String(valores[k]) !== String(original)) cambios[k] = valores[k] === '' ? null : valores[k];
    }
    if (!Object.keys(cambios).length) return;
    if ('descuento' in cambios) cambios.descuento = cambios.descuento ?? 0;
    ejecutar(() => cotizaciones.actualizar(c.id, cambios));
  };

  const guardarItem = (it) => {
    const datosItem = {
      ...(it.servicioId !== undefined && !it.id ? { servicioId: it.servicioId } : {}),
      ...(it.descripcion !== undefined ? { descripcion: it.descripcion } : {}),
      ...(it.detalle !== undefined ? { detalle: it.detalle } : {}),
      ...(it.cantidad !== undefined ? { cantidad: Number(it.cantidad) } : {}),
      ...(it.precioUnitario !== undefined ? { precioUnitario: Number(it.precioUnitario) } : {}),
    };
    return ejecutar(() => (it.id ? cotizaciones.actualizarItem(c.id, it.id, datosItem) : cotizaciones.agregarItem(c.id, datosItem)), { silencioso: !!it.id });
  };

  const eliminarItem = (it) => ejecutar(() => cotizaciones.eliminarItem(c.id, it.id));

  const guardarCuotas = () => ejecutar(() => cotizaciones.guardarCuotas(c.id, cuotas.map((q) => ({ ...q, monto: Number(q.monto), fechaEstimada: q.fechaEstimada || null }))));

  const enviar = async () => {
    if (!(await confirmar({ titulo: `¿Enviar ${c.codigo} a ${c.emailCliente}?`, mensaje: `Le llega un correo con el resumen, el PDF y el link para aprobar. Vence en ${c.validezDias} días.`, accion: 'Enviar cotización' }))) return;
    ejecutar(() => cotizaciones.enviar(c.id), { editar: false });
  };

  const reenviar = () => ejecutar(() => cotizaciones.reenviar(c.id), { editar: false });

  const duplicar = async () => {
    const r = await ejecutar(() => cotizaciones.duplicar(c.id), { editar: false });
    if (r) navegar(`/panel/cotizaciones/${r.cotizacion.id}`);
  };

  const abrirCaso = async () => {
    if (datos.casoId) { navegar(`/panel/casos/${datos.casoId}`); return; }
    const r = await ejecutar(() => casos.abrir(c.id), { editar: false });
    if (r) navegar(`/panel/casos/${r.caso.id}`);
  };

  const anular = async (e) => {
    e.preventDefault();
    const r = await ejecutar(() => cotizaciones.anular(c.id, motivoAnular.trim() || undefined), { editar: false });
    if (r) setAnulando(false);
  };

  const verPdf = async () => {
    try {
      const blob = await descargarBlob(cotizaciones.pdfUrl(c.id), { ver: 1 });
      setPdf(URL.createObjectURL(blob));
    } catch (err) {
      toast.error(mensajeError(err, 'No se pudo generar el PDF'));
    }
  };

  const copiarLink = async () => {
    try { await navigator.clipboard.writeText(datos.linkCliente); toast.success('Link copiado'); } catch { toast.error('No se pudo copiar'); }
  };

  return (
    <div className="space-y-6">
      <div>
        {c.consultaId ? <Link to={`/panel/consultas/${c.consultaId}`} className="text-sm text-secondary-500 hover:text-primary-700">← Consulta {c.consultaCodigo}</Link>
          : <Link to="/panel/cotizaciones" className="text-sm text-secondary-500 hover:text-primary-700">← Cotizaciones</Link>}
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-secondary-900">{c.codigo}</h1>
          <span className="text-sm text-secondary-500">versión {c.version}</span>
          <Insignia clase={ESTADOS_COTIZACION[c.estado]?.clase}>{ESTADOS_COTIZACION[c.estado]?.etiqueta}</Insignia>
          {ocupado && <Spinner className="h-4 w-4" />}
        </div>
        <p className="mt-1 text-sm text-secondary-500">
          {c.fechaEnvio ? `Enviada ${formatearFecha(c.fechaEnvio)} · vence ${formatearFecha(c.fechaVencimiento)}` : 'Borrador sin enviar'}
          {c.fechaPrimeraVista && ` · vista por el cliente ${formatearFechaHora(c.fechaPrimeraVista)}`}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {c.estado === 'borrador' && (
          <button type="button" className="btn-acento" onClick={enviar} disabled={ocupado || !!datos.errorParaEnviar} title={datos.errorParaEnviar || ''}>Enviar al cliente</button>
        )}
        {c.estado === 'aprobada' && <button type="button" className="btn-primary" onClick={abrirCaso} disabled={ocupado}>{datos.casoId ? 'Ir al caso' : 'Abrir el caso'}</button>}
        {ESTADOS_ABIERTOS.includes(c.estado) && <button type="button" className="btn-secondary" onClick={reenviar} disabled={ocupado}>Reenviar correo</button>}
        {datos.linkCliente && <button type="button" className="btn-secondary" onClick={copiarLink}>{c.estado === 'aprobada' ? 'Copiar link de pago' : 'Copiar link del cliente'}</button>}
        <button type="button" className="btn-secondary" onClick={verPdf}>Vista previa PDF</button>
        <button type="button" className="btn-secondary" onClick={duplicar} disabled={ocupado}>Duplicar</button>
        {!final && <button type="button" className="btn-ghost text-error-700" onClick={() => setAnulando(true)}>Anular</button>}
      </div>
      {c.estado === 'borrador' && datos.errorParaEnviar && <p className="rounded-lg bg-warning-50 px-4 py-2 text-sm text-warning-800">Para enviar: {datos.errorParaEnviar}</p>}
      {ESTADOS_CON_NUEVA_VERSION.includes(c.estado) && <p className="rounded-lg bg-primary-50 px-4 py-2 text-sm text-primary-800">Si cambias algo se crea la versión {c.version + 1} y el link actual deja de funcionar.</p>}
      {c.estado === 'aprobada' && <p className="rounded-lg bg-success-50 px-4 py-2 text-sm text-success-800">Aprobada por {c.aprobadaPorNombre} el {formatearFechaHora(c.fechaRespuesta)}{c.aprobadaIp ? ` (IP ${c.aprobadaIp})` : ''}.</p>}
      {c.estado === 'rechazada' && <p className="rounded-lg bg-error-50 px-4 py-2 text-sm text-error-700">Rechazada el {formatearFechaHora(c.fechaRespuesta)}: {c.motivoRechazo}</p>}

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <form onSubmit={guardarCabecera} onBlur={(e) => { if (!final && e.target.dataset.cabecera) guardarCabecera(); }} className="card grid gap-4 p-5 sm:grid-cols-2">
            <fieldset disabled={final} className="contents">
              <Campo id="titulo" etiqueta="Título" className="sm:col-span-2"><input id="titulo" data-cabecera className="input" value={form.titulo} onChange={cambiar('titulo')} maxLength={200} /></Campo>
              <Campo id="nombreCliente" etiqueta="Cliente"><input id="nombreCliente" data-cabecera className="input" value={form.nombreCliente} onChange={cambiar('nombreCliente')} /></Campo>
              <Campo id="emailCliente" etiqueta="Email del cliente"><input id="emailCliente" data-cabecera type="email" className="input" value={form.emailCliente} onChange={cambiar('emailCliente')} /></Campo>
              <Campo id="rutCliente" etiqueta="RUT" opcional><input id="rutCliente" data-cabecera className="input" value={form.rutCliente} onChange={cambiar('rutCliente')} /></Campo>
              <Campo id="areaId" etiqueta="Área" opcional>
                <select id="areaId" className="input" value={form.areaId} onChange={cambiarYGuardar('areaId')}>
                  <option value="">Sin área</option>
                  {areas.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
                </select>
              </Campo>
              <Campo id="descripcionCaso" etiqueta="Descripción del caso (la ve el cliente)" className="sm:col-span-2">
                <textarea id="descripcionCaso" data-cabecera rows={3} className="input" value={form.descripcionCaso} onChange={cambiar('descripcionCaso')} />
              </Campo>
            </fieldset>
          </form>

          <section className="card p-5">
            <h2 className="mb-3 font-semibold text-secondary-900">Honorarios</h2>
            <ItemsCotizacion cotizacion={{ ...c, moneda }} items={items} setItems={setItems} soloLectura={final} onGuardar={guardarItem} onEliminar={eliminarItem} />
            <div className="mt-4 flex flex-col items-end gap-1 text-sm">
              <p>Subtotal: <span className="inline-block w-32 text-right">{m(subtotal)}</span></p>
              <p className="flex items-center gap-2">
                <label htmlFor="descuento">Descuento:</label>
                <input id="descuento" data-cabecera type="number" min="0" className="input w-32 py-1 text-right" value={form.descuento} disabled={final}
                  onChange={cambiar('descuento')} onBlur={() => guardarCabecera()} />
              </p>
              <p className="text-lg font-semibold text-primary-900">Total: <span className="inline-block w-32 text-right">{m(total)}</span></p>
              {Number(c.retencion) > 0 && <p className="text-xs text-secondary-500">Retención informativa: {m(c.retencion)}</p>}
            </div>
          </section>

          <section className="card space-y-4 p-5">
            <h2 className="font-semibold text-secondary-900">Forma de pago y condiciones</h2>
            <fieldset disabled={final} className="grid gap-4 sm:grid-cols-3">
              <Campo id="formaPago" etiqueta="Forma de pago">
                <select id="formaPago" className="input" value={form.formaPago} onChange={cambiarYGuardar('formaPago')}>
                  {Object.entries(FORMAS_PAGO).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                </select>
              </Campo>
              <Campo id="moneda" etiqueta="Moneda">
                <select id="moneda" className="input" value={form.moneda} onChange={cambiarYGuardar('moneda')}><option value="CLP">CLP</option><option value="UF">UF</option></select>
              </Campo>
              <Campo id="validezDias" etiqueta="Validez (días)">
                <input id="validezDias" type="number" min="1" max="365" className="input" value={form.validezDias} onChange={cambiar('validezDias')} onBlur={() => guardarCabecera()} />
              </Campo>
              {usaLitis && (
                <Campo id="porcentajeLitis" etiqueta="% cuota litis">
                  <input id="porcentajeLitis" type="number" min="0" max="100" step="0.5" className="input" value={form.porcentajeLitis} onChange={cambiar('porcentajeLitis')} onBlur={() => guardarCabecera()} />
                </Campo>
              )}
            </fieldset>

            {usaCuotas && (
              <div className="rounded-lg border border-secondary-200 p-4">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <h3 className="text-sm font-semibold text-secondary-800">Cuotas</h3>
                  {!final && (
                    <div className="flex items-end gap-2">
                      <label htmlFor="nCuotas" className="text-xs text-secondary-600">Repartir en</label>
                      <input id="nCuotas" type="number" min="1" max="24" className="input w-20 py-1" value={nCuotas} onChange={(e) => setNCuotas(e.target.value)} />
                      <button type="button" className="btn-secondary min-h-0 py-1" onClick={() => setCuotas(repartirCuotas(total, nCuotas, moneda))}>Repartir</button>
                    </div>
                  )}
                </div>
                <ul className="mt-3 space-y-2">
                  {cuotas.map((q, i) => (
                    <li key={i} className="grid grid-cols-12 gap-2">
                      <input aria-label={`Descripción cuota ${i + 1}`} className="input col-span-5 py-1.5" disabled={final} value={q.descripcion} placeholder={`Cuota ${i + 1}`}
                        onChange={(e) => setCuotas((l) => l.map((x, j) => (j === i ? { ...x, descripcion: e.target.value } : x)))} />
                      <input aria-label={`Monto cuota ${i + 1}`} type="number" min="0" className="input col-span-3 py-1.5 text-right" disabled={final} value={q.monto}
                        onChange={(e) => setCuotas((l) => l.map((x, j) => (j === i ? { ...x, monto: e.target.value } : x)))} />
                      <input aria-label={`Fecha cuota ${i + 1}`} type="date" className="input col-span-3 px-2 py-1.5" disabled={final} value={q.fechaEstimada}
                        onChange={(e) => setCuotas((l) => l.map((x, j) => (j === i ? { ...x, fechaEstimada: e.target.value } : x)))} />
                      {!final && <button type="button" aria-label={`Quitar cuota ${i + 1}`} className="col-span-1 text-secondary-400 hover:text-error-600" onClick={() => setCuotas((l) => l.filter((_, j) => j !== i))}>✕</button>}
                    </li>
                  ))}
                </ul>
                {diferenciaCuotas !== 0 && <p className="mt-2 text-sm text-warning-700">Las cuotas suman {m(sumaCuotas(cuotas))}, {diferenciaCuotas > 0 ? 'más' : 'menos'} que el total ({m(total)}).</p>}
                {!final && (
                  <div className="mt-3 flex gap-2">
                    <button type="button" className="btn-ghost" onClick={() => setCuotas((l) => [...l, { descripcion: '', monto: 0, fechaEstimada: '' }])}>+ Cuota</button>
                    <button type="button" className="btn-primary" onClick={guardarCuotas} disabled={ocupado}>Guardar cuotas</button>
                  </div>
                )}
              </div>
            )}

            <fieldset disabled={final} className="grid gap-4">
              <Campo id="gastosNoIncluidos" etiqueta="Gastos no incluidos" ayuda="Notario, receptor judicial, Conservador de Bienes Raíces, etc.">
                <textarea id="gastosNoIncluidos" rows={2} className="input" value={form.gastosNoIncluidos} onChange={cambiar('gastosNoIncluidos')} onBlur={() => guardarCabecera()} />
              </Campo>
              <Campo id="condiciones" etiqueta="Condiciones">
                <textarea id="condiciones" rows={4} className="input" value={form.condiciones} onChange={cambiar('condiciones')} onBlur={() => guardarCabecera()} />
              </Campo>
              <Campo id="notasInternas" etiqueta="Notas internas (no las ve el cliente)">
                <textarea id="notasInternas" rows={2} className="input bg-warning-50/40" value={form.notasInternas} onChange={cambiar('notasInternas')} onBlur={() => guardarCabecera()} />
              </Campo>
            </fieldset>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="card p-4 text-sm">
            <h2 className="font-semibold text-secondary-900">Resumen</h2>
            <dl className="mt-2 space-y-1">
              <div className="flex justify-between"><dt className="text-secondary-500">Total</dt><dd className="font-semibold">{m(total)}</dd></div>
              <div className="flex justify-between"><dt className="text-secondary-500">Forma de pago</dt><dd>{FORMAS_PAGO[form.formaPago]}</dd></div>
              <div className="flex justify-between"><dt className="text-secondary-500">Abogado</dt><dd>{c.abogadoNombre}</dd></div>
              <div className="flex justify-between"><dt className="text-secondary-500">Área</dt><dd>{c.areaNombre || '-'}</dd></div>
            </dl>
          </section>
          {c.estado === 'aprobada' && datos.abono && <AbonoPanel abono={datos.abono} />}
          <section className="card p-4 text-sm">
            <h2 className="font-semibold text-secondary-900">Historial</h2>
            <ol className="mt-3 space-y-3 border-l border-secondary-200 pl-4">
              {(eventos.datos?.eventos || []).map((e) => (
                <li key={e.id}>
                  <p className="font-medium text-secondary-800">{EVENTOS[e.tipo] || e.tipo}</p>
                  <p className="text-xs text-secondary-500">{formatearFechaHora(e.createdAt)}{e.usuarioNombre ? ` · ${e.usuarioNombre}` : ''}</p>
                  {e.detalle && <p className="text-xs text-secondary-600">{e.detalle}</p>}
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>

      <Modal abierto={!!pdf} onCerrar={() => setPdf(null)} titulo={`Vista previa ${c.codigo}`} ancho="xl" sinRelleno>
        {pdf && <iframe title="Vista previa del PDF" src={pdf} className="h-[75vh] w-full" />}
      </Modal>
      <Modal abierto={anulando} onCerrar={() => setAnulando(false)} titulo={`Anular ${c.codigo}`} ancho="sm"
        pie={<PieModal onCancelar={() => setAnulando(false)} deshabilitado={ocupado}><button type="submit" form="form-anular" className="btn-danger" disabled={ocupado}>Anular</button></PieModal>}>
        <form id="form-anular" onSubmit={anular}>
          <p className="mb-3 text-sm text-secondary-600">El link del cliente deja de funcionar. No se puede deshacer, pero puedes duplicarla después.</p>
          <label htmlFor="motivoAnular" className="etiqueta">Motivo <span className="font-normal text-secondary-500">(opcional)</span></label>
          <textarea id="motivoAnular" rows={2} className="input" value={motivoAnular} onChange={(e) => setMotivoAnular(e.target.value)} maxLength={300} />
        </form>
      </Modal>
      <DialogoConfirmacion {...dialogo} />
    </div>
  );
}
