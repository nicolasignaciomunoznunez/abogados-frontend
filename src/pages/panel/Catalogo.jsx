import { useState } from 'react';
import toast from 'react-hot-toast';
import { catalogo, auth } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import { useCarga } from '../../hooks/useCarga';
import { useConfirmacion } from '../../hooks/useConfirmacion';
import { useEstudioStore } from '../../stores/estudioStore';
import { useAuthStore } from '../../stores/authStore';
import { TIPOS_HONORARIO, precioServicio } from '../../domain/cotizaciones';
import { formatearMonto } from '../../utils/formato';
import { Cargando, ErrorCarga, Insignia, Pestanas } from '../../components/ui/Basicos';
import EncabezadoPagina from '../../components/ui/EncabezadoPagina';
import DialogoConfirmacion from '../../components/ui/DialogoConfirmacion';
import Modal, { PieModal } from '../../components/ui/Modal';
import Campo from '../../components/ui/Campo';

// Refresca las áreas y el nombre que usa la web pública
const refrescarEstudio = () => {
  useEstudioStore.setState({ cargado: false });
  useEstudioStore.getState().cargar();
};

export default function Catalogo() {
  const [vista, setVista] = useState('servicios');
  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo="Catálogo y ajustes" descripcion="Servicios con precios de referencia, áreas, equipo y ajustes del estudio" />
      <Pestanas etiqueta="Sección" valor={vista} onCambiar={setVista} opciones={[
        { valor: 'servicios', etiqueta: 'Servicios' },
        { valor: 'areas', etiqueta: 'Áreas' },
        { valor: 'equipo', etiqueta: 'Equipo' },
        { valor: 'ajustes', etiqueta: 'Ajustes' },
      ]} />
      {vista === 'servicios' && <Servicios />}
      {vista === 'areas' && <Areas />}
      {vista === 'equipo' && <Equipo />}
      {vista === 'ajustes' && <Ajustes />}
    </div>
  );
}

// ---------- Servicios ----------
const SERVICIO_VACIO = { areaId: '', nombre: '', descripcion: '', tipoHonorario: 'fijo', moneda: 'CLP', precioBase: '', precioDesde: true, porcentajeLitis: '', descuento: 0, duracionEstimada: '', incluye: '', publico: true, activo: true, orden: 0 };

function Servicios() {
  const areas = useCarga(() => catalogo.areas());
  const { datos, cargando, error, recargar } = useCarga(() => catalogo.servicios());
  const { confirmar, dialogo } = useConfirmacion();
  const [editando, setEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const abrir = (s) => setEditando(s ? Object.fromEntries(Object.keys(SERVICIO_VACIO).map((k) => [k, typeof SERVICIO_VACIO[k] === 'boolean' ? !!s[k] : (s[k] ?? '')]).concat([['id', s.id]])) : { ...SERVICIO_VACIO });
  const cambiar = (c) => (e) => setEditando((s) => ({ ...s, [c]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    const { id, ...resto } = editando;
    const datosServicio = { ...resto, areaId: Number(resto.areaId), orden: Number(resto.orden) || 0 };
    try {
      if (id) await catalogo.actualizarServicio(id, datosServicio); else await catalogo.crearServicio(datosServicio);
      toast.success('Servicio guardado');
      setEditando(null);
      recargar({ silenciosa: true });
    } catch (err) { toast.error(mensajeError(err)); } finally { setGuardando(false); }
  };

  const desactivar = async (s) => {
    if (!(await confirmar({ titulo: `¿Desactivar "${s.nombre}"?`, mensaje: 'Deja de aparecer en la web y en el editor de cotizaciones. Las cotizaciones existentes no cambian.', accion: 'Desactivar', peligro: true }))) return;
    try { await catalogo.desactivarServicio(s.id); toast.success('Servicio desactivado'); recargar({ silenciosa: true }); } catch (err) { toast.error(mensajeError(err)); }
  };

  if (cargando) return <Cargando />;
  if (error) return <ErrorCarga mensaje={error} onReintentar={recargar} />;
  return (
    <>
      <div className="flex justify-end"><button type="button" className="btn-primary" onClick={() => abrir(null)}>Nuevo servicio</button></div>
      <div className="card overflow-x-auto">
        <table className="tabla">
          <thead><tr><th>Servicio</th><th>Área</th><th>Honorario</th><th>Precio</th><th>Estado</th><th /></tr></thead>
          <tbody>
            {datos.servicios.map((s) => (
              <tr key={s.id} className={s.activo ? '' : 'opacity-50'}>
                <td><p className="font-medium">{s.nombre}</p><p className="text-xs text-secondary-500">{s.duracionEstimada}</p></td>
                <td>{s.areaNombre}</td>
                <td>{TIPOS_HONORARIO[s.tipoHonorario]}</td>
                <td className="whitespace-nowrap">{precioServicio(s, formatearMonto)}{s.precioOferta !== null && s.precioOferta !== undefined && <span className="block text-xs text-secondary-500">Con {s.descuento}% de descuento</span>}</td>
                <td>{!s.activo ? <Insignia clase="bg-secondary-200 text-secondary-600">Inactivo</Insignia> : !s.publico ? <Insignia clase="bg-warning-100 text-warning-800">Solo interno</Insignia> : <Insignia clase="bg-success-100 text-success-800">Publicado</Insignia>}</td>
                <td className="whitespace-nowrap text-right">
                  <button type="button" className="text-primary-700 hover:underline" onClick={() => abrir(s)}>Editar</button>
                  {!!s.activo && <button type="button" className="ml-3 text-error-700 hover:underline" onClick={() => desactivar(s)}>Desactivar</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal abierto={!!editando} onCerrar={() => setEditando(null)} titulo={editando?.id ? 'Editar servicio' : 'Nuevo servicio'} ancho="lg"
        pie={<PieModal onCancelar={() => setEditando(null)} deshabilitado={guardando}><button type="submit" form="form-servicio" className="btn-primary" disabled={guardando}>Guardar</button></PieModal>}>
        {editando && (
          <form id="form-servicio" onSubmit={guardar} className="grid gap-4 sm:grid-cols-2">
            <Campo id="s-nombre" etiqueta="Nombre" className="sm:col-span-2"><input id="s-nombre" required className="input" value={editando.nombre} onChange={cambiar('nombre')} maxLength={150} /></Campo>
            <Campo id="s-area" etiqueta="Área">
              <select id="s-area" required className="input" value={editando.areaId} onChange={cambiar('areaId')}>
                <option value="">Elige un área</option>
                {(areas.datos?.areas || []).map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
              </select>
            </Campo>
            <Campo id="s-tipo" etiqueta="Tipo de honorario">
              <select id="s-tipo" className="input" value={editando.tipoHonorario} onChange={cambiar('tipoHonorario')}>
                {Object.entries(TIPOS_HONORARIO).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
            </Campo>
            {editando.tipoHonorario !== 'cuota_litis' && (
              <>
                <Campo id="s-moneda" etiqueta="Moneda">
                  <select id="s-moneda" className="input" value={editando.moneda} onChange={cambiar('moneda')}><option value="CLP">CLP</option><option value="UF">UF</option></select>
                </Campo>
                <Campo id="s-precio" etiqueta={editando.tipoHonorario === 'por_hora' ? 'Valor hora' : 'Precio base'} opcional>
                  <input id="s-precio" type="number" min="0" step={editando.moneda === 'UF' ? '0.01' : '1'} className="input" value={editando.precioBase} onChange={cambiar('precioBase')} />
                </Campo>
                <Campo id="s-descuento" etiqueta="Descuento (%)" ayuda="Se rebaja del precio en la web y al cotizar. 0 para quitarlo.">
                  <input id="s-descuento" type="number" min="0" max="90" step="1" className="input" value={editando.descuento} onChange={cambiar('descuento')} />
                </Campo>
              </>
            )}
            {['cuota_litis', 'mixto'].includes(editando.tipoHonorario) && (
              <Campo id="s-litis" etiqueta="% cuota litis"><input id="s-litis" type="number" min="0" max="100" step="0.5" className="input" value={editando.porcentajeLitis} onChange={cambiar('porcentajeLitis')} /></Campo>
            )}
            <Campo id="s-duracion" etiqueta="Duración estimada" opcional><input id="s-duracion" className="input" value={editando.duracionEstimada} onChange={cambiar('duracionEstimada')} maxLength={60} placeholder="2 a 4 meses" /></Campo>
            <Campo id="s-desc" etiqueta="Descripción" opcional className="sm:col-span-2"><textarea id="s-desc" rows={2} className="input" value={editando.descripcion} onChange={cambiar('descripcion')} /></Campo>
            <Campo id="s-incluye" etiqueta="Incluye" ayuda="Se copia como detalle al agregarlo a una cotización" className="sm:col-span-2"><textarea id="s-incluye" rows={3} className="input" value={editando.incluye} onChange={cambiar('incluye')} /></Campo>
            <div className="flex flex-wrap gap-4 text-sm sm:col-span-2">
              <label className="flex items-center gap-2"><input type="checkbox" checked={editando.precioDesde} onChange={cambiar('precioDesde')} /> Mostrar como &quot;Desde&quot;</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={editando.publico} onChange={cambiar('publico')} /> Publicado en la web</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={editando.activo} onChange={cambiar('activo')} /> Activo</label>
            </div>
          </form>
        )}
      </Modal>
      <DialogoConfirmacion {...dialogo} />
    </>
  );
}

// ---------- Áreas y abogados ----------
function Areas() {
  const { datos, cargando, error, recargar } = useCarga(() => catalogo.areas());
  const equipo = useCarga(() => catalogo.equipo());
  const [editando, setEditando] = useState(null);
  const [abogados, setAbogados] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const abrir = async (a) => {
    setEditando(a ? { ...a, descripcion: a.descripcion || '', activa: !!a.activa } : { nombre: '', slug: '', descripcion: '', orden: 0, activa: true });
    setAbogados(null);
    if (a) {
      try { setAbogados((await catalogo.abogadosArea(a.id)).abogados.map((x) => ({ abogadoId: x.id, esResponsable: !!x.esResponsable }))); } catch { setAbogados([]); }
    } else setAbogados([]);
  };
  const cambiar = (c) => (e) => setEditando((a) => ({ ...a, [c]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const alternarAbogado = (id) => setAbogados((l) => (l.some((x) => x.abogadoId === id) ? l.filter((x) => x.abogadoId !== id) : [...l, { abogadoId: id, esResponsable: false }]));
  const marcarResponsable = (id) => setAbogados((l) => l.map((x) => ({ ...x, esResponsable: x.abogadoId === id })));

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    const { id, nombre, slug, descripcion, orden, activa } = editando;
    try {
      const r = id ? await catalogo.actualizarArea(id, { nombre, slug, descripcion, orden: Number(orden) || 0, activa })
        : await catalogo.crearArea({ nombre, slug, descripcion, orden: Number(orden) || 0, activa });
      const areaId = id || r.area?.id;
      if (areaId && abogados) await catalogo.asignarAbogadosArea(areaId, abogados);
      toast.success('Área guardada');
      setEditando(null);
      recargar({ silenciosa: true });
      refrescarEstudio();
    } catch (err) { toast.error(mensajeError(err)); } finally { setGuardando(false); }
  };

  if (cargando) return <Cargando />;
  if (error) return <ErrorCarga mensaje={error} onReintentar={recargar} />;
  return (
    <>
      <div className="flex justify-end"><button type="button" className="btn-primary" onClick={() => abrir(null)}>Nueva área</button></div>
      <div className="grid gap-3 md:grid-cols-2">
        {datos.areas.map((a) => (
          <button key={a.id} type="button" onClick={() => abrir(a)} className="card p-4 text-left hover:border-primary-400">
            <p className="font-medium text-secondary-900">{a.nombre} {!a.activa && <Insignia clase="bg-secondary-200 text-secondary-600">Inactiva</Insignia>}</p>
            <p className="text-xs text-secondary-500">/{a.slug} · orden {a.orden}</p>
          </button>
        ))}
      </div>
      <Modal abierto={!!editando} onCerrar={() => setEditando(null)} titulo={editando?.id ? 'Editar área' : 'Nueva área'} ancho="lg"
        pie={<PieModal onCancelar={() => setEditando(null)} deshabilitado={guardando}><button type="submit" form="form-area" className="btn-primary" disabled={guardando}>Guardar</button></PieModal>}>
        {editando && (
          <form id="form-area" onSubmit={guardar} className="grid gap-4 sm:grid-cols-2">
            <Campo id="a-nombre" etiqueta="Nombre"><input id="a-nombre" required className="input" value={editando.nombre} onChange={cambiar('nombre')} /></Campo>
            <Campo id="a-slug" etiqueta="Slug (URL)" ayuda="minúsculas-y-guiones"><input id="a-slug" required className="input" value={editando.slug} onChange={cambiar('slug')} pattern="[a-z0-9]+(-[a-z0-9]+)*" /></Campo>
            <Campo id="a-desc" etiqueta="Descripción" opcional className="sm:col-span-2"><textarea id="a-desc" rows={3} className="input" value={editando.descripcion} onChange={cambiar('descripcion')} /></Campo>
            <Campo id="a-orden" etiqueta="Orden"><input id="a-orden" type="number" className="input" value={editando.orden} onChange={cambiar('orden')} /></Campo>
            <label className="flex items-center gap-2 self-end pb-3 text-sm"><input type="checkbox" checked={editando.activa} onChange={cambiar('activa')} /> Activa</label>
            <fieldset className="sm:col-span-2">
              <legend className="etiqueta">Abogados del área (el responsable recibe las consultas nuevas)</legend>
              {!abogados ? <Cargando /> : (
                <ul className="divide-y divide-secondary-100 rounded-lg border border-secondary-200">
                  {(equipo.datos?.equipo || []).filter((u) => u.activo).map((u) => {
                    const asignado = abogados.find((x) => x.abogadoId === u.id);
                    return (
                      <li key={u.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                        <label className="flex items-center gap-2"><input type="checkbox" checked={!!asignado} onChange={() => alternarAbogado(u.id)} /> {u.nombre}</label>
                        {asignado && (
                          <label className="flex items-center gap-1.5 text-xs text-secondary-600">
                            <input type="radio" name="responsable" checked={asignado.esResponsable} onChange={() => marcarResponsable(u.id)} /> Responsable
                          </label>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </fieldset>
          </form>
        )}
      </Modal>
    </>
  );
}

// ---------- Equipo (perfiles públicos y roles) ----------
const ROLES = { abogado: 'Abogado', admin: 'Admin', superadmin: 'Superadmin', cliente: 'Cliente' };

function Equipo() {
  const yo = useAuthStore((s) => s.usuario);
  const { datos, cargando, error, recargar } = useCarga(() => catalogo.equipo());
  const [editando, setEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [emailRol, setEmailRol] = useState('');

  const cambiar = (c) => (e) => setEditando((u) => ({ ...u, [c]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      await catalogo.actualizarEquipo(editando.id, { cargo: editando.cargo, bio: editando.bio, fotoUrl: editando.fotoUrl, perfilPublico: editando.perfilPublico, activo: editando.activo });
      if (yo?.rol === 'superadmin' && editando.rol !== editando.rolOriginal) await auth.cambiarRol(editando.id, editando.rol);
      toast.success('Perfil guardado');
      setEditando(null);
      recargar({ silenciosa: true });
    } catch (err) { toast.error(mensajeError(err)); } finally { setGuardando(false); }
  };

  // Superadmin: sumar al equipo a alguien que ya se registró (queda como abogado)
  const sumar = async (e) => {
    e.preventDefault();
    try {
      const buscado = emailRol.trim().toLowerCase();
      let u = null;
      for (let pagina = 1; pagina <= 50 && !u; pagina += 1) {
        const r = await auth.usuarios({ rol: 'cliente', limite: 100, pagina });
        u = r.usuarios.find((x) => x.email.toLowerCase() === buscado);
        if (r.usuarios.length < 100) break;
      }
      if (!u) return toast.error('No hay una cuenta con ese email. Pídele que se registre primero.');
      await auth.cambiarRol(u.id, 'abogado');
      toast.success(`${u.nombre} ahora es abogado`);
      setEmailRol('');
      recargar({ silenciosa: true });
    } catch (err) { toast.error(mensajeError(err)); }
  };

  if (cargando) return <Cargando />;
  if (error) return <ErrorCarga mensaje={error} onReintentar={recargar} />;
  return (
    <>
      {yo?.rol === 'superadmin' && (
        <form onSubmit={sumar} className="card flex flex-col gap-2 p-4 sm:flex-row sm:items-end">
          <Campo id="email-rol" etiqueta="Sumar al equipo (cuenta ya registrada)" className="flex-1">
            <input id="email-rol" type="email" required className="input" value={emailRol} onChange={(e) => setEmailRol(e.target.value)} placeholder="email@estudio.cl" />
          </Campo>
          <button type="submit" className="btn-primary">Hacer abogado</button>
        </form>
      )}
      <div className="card overflow-x-auto">
        <table className="tabla">
          <thead><tr><th>Nombre</th><th>Rol</th><th>Cargo</th><th>Perfil web</th><th>Estado</th><th /></tr></thead>
          <tbody>
            {datos.equipo.map((u) => (
              <tr key={u.id} className={u.activo ? '' : 'opacity-50'}>
                <td><p className="font-medium">{u.nombre}</p><p className="text-xs text-secondary-500">{u.email}</p></td>
                <td>{ROLES[u.rol]}</td>
                <td>{u.cargo || '-'}</td>
                <td>{u.perfilPublico ? 'Visible' : 'Oculto'}</td>
                <td>{u.activo ? 'Activo' : 'Inactivo'}</td>
                <td className="text-right"><button type="button" className="text-primary-700 hover:underline"
                  onClick={() => setEditando({ ...u, cargo: u.cargo || '', bio: u.bio || '', fotoUrl: u.fotoUrl || '', perfilPublico: !!u.perfilPublico, activo: !!u.activo, rolOriginal: u.rol })}>Editar</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal abierto={!!editando} onCerrar={() => setEditando(null)} titulo={editando?.nombre} ancho="lg"
        pie={<PieModal onCancelar={() => setEditando(null)} deshabilitado={guardando}><button type="submit" form="form-equipo" className="btn-primary" disabled={guardando}>Guardar</button></PieModal>}>
        {editando && (
          <form id="form-equipo" onSubmit={guardar} className="grid gap-4 sm:grid-cols-2">
            <Campo id="e-cargo" etiqueta="Cargo"><input id="e-cargo" className="input" value={editando.cargo} onChange={cambiar('cargo')} maxLength={80} /></Campo>
            {yo?.rol === 'superadmin' && editando.id !== yo.id ? (
              <Campo id="e-rol" etiqueta="Rol">
                <select id="e-rol" className="input" value={editando.rol} onChange={cambiar('rol')}>
                  {Object.entries(ROLES).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                </select>
              </Campo>
            ) : <div />}
            <Campo id="e-foto" etiqueta="URL de la foto" opcional ayuda="https://..." className="sm:col-span-2"><input id="e-foto" type="url" className="input" value={editando.fotoUrl} onChange={cambiar('fotoUrl')} /></Campo>
            <Campo id="e-bio" etiqueta="Biografía" opcional className="sm:col-span-2"><textarea id="e-bio" rows={4} className="input" value={editando.bio} onChange={cambiar('bio')} /></Campo>
            <div className="flex gap-4 text-sm sm:col-span-2">
              <label className="flex items-center gap-2"><input type="checkbox" checked={editando.perfilPublico} onChange={cambiar('perfilPublico')} /> Visible en /equipo</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={editando.activo} onChange={cambiar('activo')} disabled={editando.id === yo?.id} /> Activo</label>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}

// ---------- Ajustes ----------
const ETIQUETAS_AJUSTE = {
  'estudio.nombre': 'Nombre del estudio',
  'contacto.whatsapp': 'WhatsApp del estudio (botón de la web)',
  'consultas.horasRespuesta': 'Horas para responder (promesa del acuse)',
  'cotizaciones.validezDias': 'Validez por defecto de una cotización (días)',
  'cotizaciones.diasSeguimiento': 'Días sin respuesta para hacer seguimiento a una cotización',
  'cotizaciones.condiciones': 'Condiciones generales (se copian a cada cotización)',
  'cotizaciones.retencionPorcentaje': 'Retención informativa (%)',
  'pagos.valorUf': 'Valor de la UF de hoy (en pesos)',
  'pagos.valorUfFecha': 'Fecha del valor UF',
  'diagnostico.despido.publicado': 'Diagnóstico de despido',
  'diagnostico.despido.servicioRevision': 'Diagnóstico de despido: servicio para revisar el finiquito',
  'diagnostico.despido.servicioDemanda': 'Diagnóstico de despido: servicio para demandar',
  'calculadoras.ingresoMinimo': 'Calculadoras: ingreso mínimo',
  'calculadoras.ingresoMinimoReducido': 'Calculadoras: ingreso mínimo, menores de 18 y mayores de 65',
  'calculadoras.ingresoMinimoDesde': 'Calculadoras: ingreso mínimo vigente desde',
};

function Ajustes() {
  const { datos, cargando, error, recargar } = useCarga(() => catalogo.ajustes());
  const [valores, setValores] = useState(null);
  const [guardando, setGuardando] = useState(false);
  if (cargando) return <Cargando />;
  if (error) return <ErrorCarga mensaje={error} onReintentar={recargar} />;
  const actuales = valores || Object.fromEntries(datos.ajustes.map((a) => [a.clave, a.valor]));

  const guardar = async (e) => {
    e.preventDefault();
    const cambios = Object.fromEntries(Object.entries(actuales).filter(([k, v]) => datos.ajustes.find((a) => a.clave === k)?.valor !== v));
    if (!Object.keys(cambios).length) return toast('Sin cambios');
    setGuardando(true);
    try {
      await catalogo.guardarAjustes(cambios);
      toast.success('Ajustes guardados');
      setValores(null);
      recargar({ silenciosa: true });
      refrescarEstudio();
    } catch (err) { toast.error(mensajeError(err)); } finally { setGuardando(false); }
  };

  return (
    <form onSubmit={guardar} className="card max-w-3xl space-y-4 p-5">
      {datos.ajustes.map((a) => (
        <Campo key={a.clave} id={`aj-${a.clave}`} etiqueta={ETIQUETAS_AJUSTE[a.clave] || a.clave} ayuda={a.descripcion}>
          {a.clave.endsWith('condiciones') ? (
            <textarea id={`aj-${a.clave}`} rows={5} className="input" value={actuales[a.clave]} onChange={(e) => setValores({ ...actuales, [a.clave]: e.target.value })} />
          ) : a.clave === 'diagnostico.despido.publicado' ? (
            <>
              <select id={`aj-${a.clave}`} className="input" value={actuales[a.clave]} onChange={(e) => setValores({ ...actuales, [a.clave]: e.target.value })}>
                <option value="0">Borrador: solo lo ve el equipo</option>
                <option value="1">Publicado en la web</option>
              </select>
              <a href="/diagnostico/despido" target="_blank" rel="noreferrer" className="mt-1.5 inline-block text-sm font-medium text-primary-700 hover:underline">Probar el diagnóstico</a>
            </>
          ) : (
            <input id={`aj-${a.clave}`} className="input" value={actuales[a.clave]} onChange={(e) => setValores({ ...actuales, [a.clave]: e.target.value })} />
          )}
        </Campo>
      ))}
      <button type="submit" className="btn-primary" disabled={guardando}>Guardar ajustes</button>
    </form>
  );
}
