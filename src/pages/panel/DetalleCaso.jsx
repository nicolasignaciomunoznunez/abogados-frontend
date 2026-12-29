import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { casos, catalogo } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import { useCarga } from '../../hooks/useCarga';
import { useConfirmacion } from '../../hooks/useConfirmacion';
import { useAuthStore, esAdmin } from '../../stores/authStore';
import { ESTADOS_CASO, TIPOS_FECHA, separarFechas } from '../../domain/casos';
import { ABONO_PAGADO } from '../../domain/pagos';
import { formatearBytes, formatearFecha } from '../../utils/formato';
import { descargarArchivo } from '../../utils/descargas';
import { Cargando, ErrorCarga, Insignia } from '../../components/ui/Basicos';
import Campo from '../../components/ui/Campo';
import DialogoConfirmacion from '../../components/ui/DialogoConfirmacion';
import ModalParteCaso from '../../components/panel/ModalParteCaso';

function Seccion({ titulo, accion, onAgregar, vacio, children }) {
  return (
    <section className="card p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold text-secondary-900">{titulo}</h2>
        <button type="button" className="btn-secondary" onClick={onAgregar}>{accion}</button>
      </div>
      {children.length ? <ul className="mt-3 divide-y divide-secondary-100">{children}</ul> : <p className="mt-2 text-sm text-secondary-500">{vacio}</p>}
    </section>
  );
}

function Fila({ item, nombre, onEditar, onEliminar, children }) {
  return (
    <li className="flex items-start justify-between gap-3 py-3 text-sm">
      <div className="min-w-0 break-words">
        {children}
        {!item.visibleCliente && <Insignia clase="mt-1 bg-warning-100 text-warning-800">Interno: no lo ve el cliente</Insignia>}
      </div>
      <div className="flex flex-shrink-0 gap-3 text-xs font-medium">
        <button type="button" className="py-1 text-primary-700 hover:underline" aria-label={`Editar ${nombre}`} onClick={onEditar}>Editar</button>
        <button type="button" className="py-1 text-error-700 hover:underline" aria-label={`Eliminar ${nombre}`} onClick={onEliminar}>Eliminar</button>
      </div>
    </li>
  );
}

// El abogado carga aquí lo que el cliente ve en su portal
export default function DetalleCaso() {
  const { id } = useParams();
  const admin = esAdmin(useAuthStore((s) => s.usuario));
  const { datos, cargando, error, recargar, setDatos } = useCarga(() => casos.obtener(id), [id]);
  const equipo = useCarga(() => (admin ? catalogo.equipo() : Promise.resolve({ equipo: [] })), [admin]);
  const { confirmar, dialogo } = useConfirmacion();
  const [modal, setModal] = useState(null); // { parte, item? }
  const [ocupado, setOcupado] = useState(false);

  if (cargando) return <Cargando />;
  if (error) return <ErrorCarga mensaje={error} onReintentar={recargar} />;
  const { caso: c, avances, documentos, fechas, linkCliente, abono } = datos;
  const { proximas, pasadas } = separarFechas(fechas);

  const mostrar = (r) => {
    toast[r.emailEnviado === false ? 'error' : 'success'](r.message);
    setDatos((d) => ({ ...d, ...r }));
  };

  const ejecutar = async (fn) => {
    setOcupado(true);
    try {
      mostrar(await fn());
      return true;
    } catch (err) {
      toast.error(mensajeError(err));
      return false;
    } finally {
      setOcupado(false);
    }
  };

  const eliminar = async (parte, item, nombre) => {
    const mensaje = parte === 'documentos' ? 'Se borra el archivo y no se puede recuperar.' : 'No se puede deshacer.';
    if (await confirmar({ titulo: `¿Eliminar "${nombre}"?`, mensaje, accion: 'Eliminar', peligro: true })) {
      ejecutar(() => casos.eliminarParte(c.id, parte, item.id));
    }
  };

  const fila = (parte, item, nombre, contenido) => (
    <Fila key={item.id} item={item} nombre={nombre} onEditar={() => setModal({ parte, item })} onEliminar={() => eliminar(parte, item, nombre)}>{contenido}</Fila>
  );

  const copiarLink = async () => {
    try { await navigator.clipboard.writeText(linkCliente); toast.success('Link copiado'); } catch { toast.error('No se pudo copiar'); }
  };

  const renovar = async () => {
    if (await confirmar({
      titulo: '¿Cambiar el link del cliente?',
      mensaje: `El link actual deja de funcionar y le enviamos uno nuevo a ${c.emailCliente}. Úsalo si el link llegó a manos de otra persona.`,
      accion: 'Cambiar y enviar',
    })) ejecutar(() => casos.enviarLink(c.id, true));
  };

  const guardarCausa = (e) => {
    e.preventDefault();
    ejecutar(() => casos.actualizar(c.id, Object.fromEntries(new FormData(e.currentTarget))));
  };

  return (
    <div className="space-y-6">
      <div>
        <Link to="/panel/casos" className="text-sm text-secondary-500 hover:text-primary-700">← Casos</Link>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-secondary-900">{c.titulo}</h1>
          {abono && <Insignia clase={ABONO_PAGADO.clase}>{ABONO_PAGADO.etiqueta}</Insignia>}
          <Insignia clase={ESTADOS_CASO[c.estado]?.clase}>{ESTADOS_CASO[c.estado]?.etiqueta}</Insignia>
        </div>
        <p className="mt-1 text-sm text-secondary-500">
          {c.codigo} · {c.nombreCliente} · <Link to={`/panel/cotizaciones/${c.cotizacionId}`} className="text-primary-700 hover:underline">{c.cotizacionCodigo}</Link>
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Seccion titulo="Fechas" accion="Agregar fecha" onAgregar={() => setModal({ parte: 'fechas' })} vacio="Agrega audiencias, plazos o trámites.">
            {[...proximas, ...pasadas].map((f) => fila('fechas', f, f.titulo, (
              <>
                <p className="text-xs text-secondary-500">{TIPOS_FECHA[f.tipo]} · {formatearFecha(f.fecha)}{f.hora ? `, ${f.hora} h` : ''}{pasadas.includes(f) ? ' · ya pasó' : ''}</p>
                <p className="font-medium text-secondary-900">{f.titulo}</p>
                {f.lugar && <p className="text-secondary-600">{f.lugar}</p>}
                {f.detalle && <p className="whitespace-pre-line text-secondary-600">{f.detalle}</p>}
              </>
            )))}
          </Seccion>
          <Seccion titulo="Avances" accion="Agregar avance" onAgregar={() => setModal({ parte: 'avances' })} vacio="Cuéntale al cliente cómo va su caso.">
            {avances.map((a) => fila('avances', a, a.titulo, (
              <>
                <p className="text-xs text-secondary-500">{formatearFecha(a.fecha)}{a.autorNombre ? ` · ${a.autorNombre}` : ''}</p>
                <p className="font-medium text-secondary-900">{a.titulo}</p>
                {a.detalle && <p className="whitespace-pre-line text-secondary-600">{a.detalle}</p>}
              </>
            )))}
          </Seccion>
          <Seccion titulo="Documentos" accion="Subir documentos" onAgregar={() => setModal({ parte: 'documentos' })} vacio="Sube demandas, resoluciones o escrituras.">
            {documentos.map((d) => fila('documentos', d, d.nombreOriginal, (
              <>
                <button type="button" className="break-words text-left font-medium text-primary-700 hover:underline" onClick={() => descargarArchivo(casos.documentoUrl(c.id, d.id), d.nombreOriginal)}>{d.nombreOriginal}</button>
                <p className="text-xs text-secondary-500">{formatearFecha(d.createdAt)} · {formatearBytes(d.tamanoBytes)}{d.autorNombre ? ` · ${d.autorNombre}` : ''}</p>
              </>
            )))}
          </Seccion>
        </div>

        <aside className="space-y-4">
          <section className="card space-y-2 p-4 text-sm">
            <h2 className="font-semibold text-secondary-900">Portal del cliente</h2>
            <p className="break-words text-secondary-600">{c.emailCliente}</p>
            <a href={linkCliente} target="_blank" rel="noreferrer" className="btn-secondary w-full">Ver como cliente</a>
            <button type="button" className="btn-secondary w-full" onClick={copiarLink}>Copiar link</button>
            <button type="button" className="btn-secondary w-full" disabled={ocupado} onClick={() => ejecutar(() => casos.enviarLink(c.id))}>Enviar link por correo</button>
            <button type="button" className="btn-ghost w-full" disabled={ocupado} onClick={renovar}>Cambiar link</button>
          </section>
          <section className="card space-y-4 p-4 text-sm">
            <Campo id="estado" etiqueta="Estado">
              <select id="estado" className="input" value={c.estado} disabled={ocupado} onChange={(e) => { const estado = e.target.value; ejecutar(() => casos.actualizar(c.id, { estado })); }}>
                {Object.entries(ESTADOS_CASO).map(([v, e]) => <option key={v} value={v}>{e.etiqueta}</option>)}
              </select>
            </Campo>
            {admin && equipo.datos?.equipo.length > 0 ? (
              <Campo id="abogado" etiqueta="Abogado">
                <select id="abogado" className="input" value={c.abogadoId} disabled={ocupado} onChange={(e) => { const abogadoId = Number(e.target.value); ejecutar(() => casos.actualizar(c.id, { abogadoId })); }}>
                  {equipo.datos.equipo.filter((u) => u.activo || u.id === c.abogadoId).map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}
                </select>
              </Campo>
            ) : <p><span className="text-secondary-500">Abogado: </span>{c.abogadoNombre}</p>}
          </section>
          <form onSubmit={guardarCausa} className="card space-y-4 p-4">
            <Campo id="titulo" etiqueta="Título del caso"><input id="titulo" name="titulo" className="input" required maxLength={200} defaultValue={c.titulo} /></Campo>
            <Campo id="tribunal" etiqueta="Tribunal" opcional><input id="tribunal" name="tribunal" className="input" maxLength={150} defaultValue={c.tribunal || ''} /></Campo>
            <Campo id="rolCausa" etiqueta="Rol, RIT o RUC" opcional><input id="rolCausa" name="rolCausa" className="input" maxLength={60} defaultValue={c.rolCausa || ''} /></Campo>
            <button type="submit" className="btn-primary w-full" disabled={ocupado}>Guardar</button>
          </form>
        </aside>
      </div>

      {modal && (
        <ModalParteCaso key={`${modal.parte}-${modal.item?.id ?? 'nuevo'}`} casoId={c.id} {...modal}
          onCerrar={() => setModal(null)} onGuardado={(r) => { setModal(null); mostrar(r); }} />
      )}
      <DialogoConfirmacion {...dialogo} />
    </div>
  );
}
