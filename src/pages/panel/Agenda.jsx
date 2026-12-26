import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { agenda, catalogo, cotizaciones } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import { useCarga } from '../../hooks/useCarga';
import { useAuthStore, esAdmin } from '../../stores/authStore';
import { ESTADOS_REUNION, MODALIDADES, fechaReunion, horaChile } from '../../domain/reuniones';
import { Cargando, ErrorCarga, EstadoVacio, Insignia, Pestanas } from '../../components/ui/Basicos';
import EncabezadoPagina from '../../components/ui/EncabezadoPagina';
import CambiarHora from '../../components/CambiarHora';
import Modal, { PieModal } from '../../components/ui/Modal';
import Campo from '../../components/ui/Campo';

const VISTAS = [
  { valor: 'proximas', etiqueta: 'Próximas' },
  { valor: 'pasadas', etiqueta: 'Pasadas' },
  { valor: 'canceladas', etiqueta: 'Canceladas' },
];

export default function Agenda() {
  const navegar = useNavigate();
  const admin = esAdmin(useAuthStore((s) => s.usuario));
  const [vista, setVista] = useState('proximas');
  const [abogadoId, setAbogadoId] = useState('');
  const { datos, cargando, error, recargar } = useCarga(
    () => agenda.reuniones({ vista, abogadoId: abogadoId || undefined }),
    [vista, abogadoId]
  );
  const equipo = useCarga(() => (admin ? catalogo.equipo() : Promise.resolve({ equipo: [] })), [admin]);
  const [modal, setModal] = useState(null); // { tipo: 'hora' | 'cancelar' | 'link', reunion }
  const [texto, setTexto] = useState('');
  const [ocupado, setOcupado] = useState(false);

  const abrir = (tipo, reunion) => { setTexto(''); setModal({ tipo, reunion }); };

  const accion = async (fn) => {
    setOcupado(true);
    try {
      const r = await fn();
      toast.success(r.message);
      setModal(null);
      await recargar({ silenciosa: true });
    } catch (err) {
      toast.error(mensajeError(err));
    } finally {
      setOcupado(false);
    }
  };

  const enviarModal = (e) => {
    e.preventDefault();
    const { tipo, reunion } = modal;
    accion(() => (tipo === 'cancelar' ? agenda.cancelar(reunion.id, texto.trim()) : agenda.cambiarLink(reunion.id, texto.trim())));
  };

  const cotizar = async (r) => {
    setOcupado(true);
    try {
      const res = await cotizaciones.crear(r.consultaId
        ? { consultaId: r.consultaId, titulo: `Honorarios ${r.nombre}` }
        : { nombreCliente: r.nombre, emailCliente: r.email, titulo: `Honorarios ${r.nombre}` });
      toast.success('Cotización creada como borrador');
      navegar(`/panel/cotizaciones/${res.cotizacion.id}`);
    } catch (err) {
      toast.error(mensajeError(err));
      setOcupado(false);
    }
  };

  const ahora = new Date();
  const cancelando = modal?.tipo === 'cancelar';

  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo="Agenda" descripcion="Reuniones con clientes, en hora de Chile"
        acciones={<Link to="/panel/agenda/horarios" className="btn-primary">{admin ? 'Configurar horarios' : 'Mis horarios'}</Link>} />
      {admin && (
        <div className="max-w-xs">
          <label htmlFor="abogado" className="etiqueta">Abogado</label>
          <select id="abogado" className="input" value={abogadoId} onChange={(e) => setAbogadoId(e.target.value)}>
            <option value="">Todos</option>
            {(equipo.datos?.equipo || []).filter((u) => u.activo).map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}
          </select>
        </div>
      )}
      <Pestanas opciones={VISTAS} valor={vista} onCambiar={setVista} etiqueta="Reuniones" />

      {cargando ? <Cargando /> : error ? <ErrorCarga mensaje={error} onReintentar={recargar} /> : !datos.reuniones.length ? (
        <EstadoVacio titulo="No hay reuniones aquí"
          descripcion={vista === 'proximas' ? 'Cuando un cliente reserve una hora, aparecerá en esta lista. Para recibir reservas, activa la agenda en los horarios.' : null} />
      ) : (
        <ul className="space-y-3">
          {datos.reuniones.map((r) => {
            const empezo = new Date(r.inicio) <= ahora;
            const activa = r.estado === 'confirmada' && !empezo;
            return (
              <li key={r.id} className="card p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-secondary-900">{fechaReunion(r.inicio)} a {horaChile(r.fin)}</p>
                    <p className="text-sm text-secondary-700">
                      {r.nombre} · {MODALIDADES[r.modalidad]}{admin ? ` · con ${r.abogadoNombre}` : ''}
                    </p>
                    <p className="text-sm text-secondary-500">
                      <a href={`mailto:${r.email}`} className="hover:underline">{r.email}</a>
                      {r.telefono && <> · <a href={`tel:${r.telefono}`} className="hover:underline">{r.telefono}</a></>}
                      {r.consultaId && <> · <Link to={`/panel/consultas/${r.consultaId}`} className="text-primary-700 hover:underline">{r.consultaCodigo}</Link></>}
                    </p>
                  </div>
                  <Insignia clase={ESTADOS_REUNION[r.estado].clase}>
                    {r.estado === 'confirmada' && empezo ? 'Falta marcar asistencia' : ESTADOS_REUNION[r.estado].etiqueta}
                  </Insignia>
                </div>
                {r.motivo && <p className="mt-2 whitespace-pre-line text-sm text-secondary-700">{r.motivo}</p>}
                {r.estado === 'cancelada' && (
                  <p className="mt-2 text-sm text-secondary-500">Cancelada por {r.canceladaPor === 'cliente' ? 'el cliente' : 'el estudio'}{r.motivoCancelacion ? `: ${r.motivoCancelacion}` : ''}</p>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  {r.estado === 'confirmada' && r.linkVideollamada && r.modalidad === 'videollamada' && new Date(r.fin) > ahora && (
                    <a href={r.linkVideollamada} target="_blank" rel="noreferrer" className="btn-primary">Entrar</a>
                  )}
                  {activa && <button type="button" className="btn-secondary" disabled={ocupado} onClick={() => abrir('hora', r)}>Cambiar hora</button>}
                  {activa && r.modalidad === 'videollamada' && <button type="button" className="btn-secondary" disabled={ocupado} onClick={() => abrir('link', r)}>Cambiar link</button>}
                  {activa && <button type="button" className="btn-ghost text-error-700" disabled={ocupado} onClick={() => abrir('cancelar', r)}>Cancelar</button>}
                  {empezo && r.estado !== 'cancelada' && (
                    <>
                      {r.estado !== 'realizada' && <button type="button" className="btn-secondary" disabled={ocupado} onClick={() => accion(() => agenda.asistencia(r.id, 'realizada'))}>Se realizó</button>}
                      {r.estado !== 'no_asistio' && <button type="button" className="btn-ghost" disabled={ocupado} onClick={() => accion(() => agenda.asistencia(r.id, 'no_asistio'))}>No asistió</button>}
                      <button type="button" className="btn-acento" disabled={ocupado} onClick={() => cotizar(r)}>Crear cotización</button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <CambiarHora
        abierto={modal?.tipo === 'hora'}
        actual={modal?.reunion.inicio}
        cargarHoras={() => agenda.horas(modal.reunion.id)}
        guardar={(inicio) => agenda.reagendar(modal.reunion.id, inicio)}
        onCerrar={() => setModal(null)}
        onCambiada={() => { setModal(null); recargar({ silenciosa: true }); }}
      />
      <Modal abierto={cancelando || modal?.tipo === 'link'} onCerrar={() => setModal(null)} ancho="sm"
        titulo={cancelando ? 'Cancelar reunión' : 'Cambiar link de la videollamada'}
        pie={(
          <PieModal onCancelar={() => setModal(null)} deshabilitado={ocupado}>
            <button type="submit" form="form-reunion" className={cancelando ? 'btn-danger' : 'btn-primary'} disabled={ocupado}>
              {cancelando ? 'Cancelar reunión' : 'Guardar y avisar'}
            </button>
          </PieModal>
        )}>
        <form id="form-reunion" onSubmit={enviarModal}>
          {cancelando ? (
            <Campo id="motivo-reunion" etiqueta="Motivo" opcional ayuda="El cliente lo verá en el correo de cancelación">
              <textarea id="motivo-reunion" rows={3} maxLength={255} className="input" value={texto} onChange={(e) => setTexto(e.target.value)} data-autofocus />
            </Campo>
          ) : (
            <Campo id="link-reunion" etiqueta="Nuevo link" ayuda="Solo para esta reunión. Se lo enviamos al cliente por correo.">
              <input id="link-reunion" type="url" required maxLength={500} placeholder="https://" className="input" value={texto} onChange={(e) => setTexto(e.target.value)} data-autofocus />
            </Campo>
          )}
        </form>
      </Modal>
    </div>
  );
}
