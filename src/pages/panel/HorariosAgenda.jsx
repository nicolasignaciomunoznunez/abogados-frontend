import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { agenda, catalogo } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import { useCarga } from '../../hooks/useCarga';
import { useAuthStore, esAdmin } from '../../stores/authStore';
import { DIAS_SEMANA, errorDelDia, fechaReunion, horariosParaApi, horariosPorDia } from '../../domain/reuniones';
import { Cargando, ErrorCarga } from '../../components/ui/Basicos';
import EncabezadoPagina from '../../components/ui/EncabezadoPagina';
import Campo from '../../components/ui/Campo';
import Spinner from '../../components/ui/Spinner';

export default function HorariosAgenda() {
  const usuario = useAuthStore((s) => s.usuario);
  const admin = esAdmin(usuario);
  const [abogadoId, setAbogadoId] = useState(usuario.id);
  const equipo = useCarga(() => (admin ? catalogo.equipo() : Promise.resolve({ equipo: [] })), [admin]);
  const { datos, cargando, error, recargar } = useCarga(() => agenda.configuracion(abogadoId), [abogadoId]);

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link to="/panel/agenda" className="text-sm text-secondary-500 hover:text-primary-700">← Agenda</Link>
        <EncabezadoPagina titulo="Horarios para reuniones" descripcion="Los clientes solo pueden reservar dentro de estas horas (hora de Chile)" />
      </div>
      {admin && (
        <div className="max-w-xs">
          <label htmlFor="abogado" className="etiqueta">Agenda de</label>
          <select id="abogado" className="input" value={abogadoId} onChange={(e) => setAbogadoId(Number(e.target.value))}>
            <option value={usuario.id}>{usuario.nombre} (yo)</option>
            {(equipo.datos?.equipo || []).filter((u) => u.activo && u.id !== usuario.id).map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}
          </select>
        </div>
      )}
      {cargando ? <Cargando /> : error ? <ErrorCarga mensaje={error} onReintentar={recargar} /> : (
        // key: al cambiar de abogado los formularios parten de cero
        <div key={datos.agenda.abogadoId} className="space-y-6">
          <Configuracion inicial={datos} abogadoId={abogadoId} />
          <Bloqueos inicial={datos.bloqueos} abogadoId={abogadoId} />
        </div>
      )}
    </div>
  );
}

const NUMEROS = [
  { campo: 'duracionMinutos', etiqueta: 'Duración (minutos)', min: 15, max: 180, paso: 5 },
  { campo: 'holguraMinutos', etiqueta: 'Pausa entre reuniones (minutos)', min: 0, max: 120, paso: 5 },
  { campo: 'anticipacionHoras', etiqueta: 'Anticipación mínima (horas)', min: 0, max: 168, paso: 1 },
  { campo: 'maxDias', etiqueta: 'Hasta cuántos días adelante', min: 1, max: 60, paso: 1 },
];

function Configuracion({ inicial, abogadoId }) {
  const [f, setF] = useState({ ...inicial.agenda, linkVideollamada: inicial.agenda.linkVideollamada || '', direccion: inicial.agenda.direccion || '' });
  const [dias, setDias] = useState(() => horariosPorDia(inicial.horarios));
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);

  const cambiar = (campo) => (e) => setF((x) => ({ ...x, [campo]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const cambiarDia = (i, tramos) => setDias((ds) => ds.map((d, j) => (j === i ? tramos : d)));
  const cambiarTramo = (i, k, campo, valor) => cambiarDia(i, dias[i].map((t, j) => (j === k ? { ...t, [campo]: valor } : t)));
  const agregarTramo = (i) => cambiarDia(i, [...dias[i], dias[i].length ? { horaInicio: '15:00', horaFin: '18:00' } : { horaInicio: '09:00', horaFin: '13:00' }]);

  const guardar = async (e) => {
    e.preventDefault();
    if (dias.some(errorDelDia)) { setError('Revisa los horarios marcados'); return; }
    setGuardando(true);
    setError(null);
    try {
      const r = await agenda.guardarConfiguracion({ ...f, horarios: horariosParaApi(dias) }, abogadoId);
      toast.success(r.message);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form onSubmit={guardar} className="card space-y-6 p-5">
      <label className="flex items-start gap-3">
        <input type="checkbox" className="mt-1" checked={f.activa} onChange={cambiar('activa')} />
        <span>
          <span className="block font-semibold text-secondary-900">Recibir reservas en línea</span>
          <span className="text-sm text-secondary-500">Al activarla, los clientes pueden elegir hora desde la web.</span>
        </span>
      </label>

      <fieldset>
        <legend className="etiqueta">Días y horas</legend>
        <ul className="divide-y divide-secondary-100">
          {DIAS_SEMANA.map((dia, i) => {
            const err = errorDelDia(dias[i]);
            return (
              <li key={dia} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start">
                <span className="w-28 pt-2 text-sm font-medium text-secondary-800">{dia}</span>
                <div className="flex-1 space-y-2">
                  {dias[i].map((t, k) => (
                    <div key={k} className="flex items-center gap-2">
                      <input type="time" aria-label={`${dia}, desde`} className="input w-32 px-3" value={t.horaInicio} onChange={(e) => cambiarTramo(i, k, 'horaInicio', e.target.value)} />
                      <span className="text-sm text-secondary-500">a</span>
                      <input type="time" aria-label={`${dia}, hasta`} className="input w-32 px-3" value={t.horaFin} onChange={(e) => cambiarTramo(i, k, 'horaFin', e.target.value)} />
                      <button type="button" className="text-sm text-error-600 hover:underline" onClick={() => cambiarDia(i, dias[i].filter((_, j) => j !== k))}>Quitar</button>
                    </div>
                  ))}
                  {!dias[i].length && <p className="pt-2 text-sm text-secondary-400">No atiende</p>}
                  {err && <p className="text-sm text-error-600">{err}</p>}
                </div>
                <div className="flex gap-3 pt-2 text-sm">
                  {dias[i].length < 4 && <button type="button" className="text-primary-700 hover:underline" onClick={() => agregarTramo(i)}>Agregar<span className="sr-only"> horario el {dia.toLowerCase()}</span></button>}
                  {i === 0 && dias[0].length > 0 && (
                    <button type="button" className="text-primary-700 hover:underline" onClick={() => setDias((ds) => ds.map((d, j) => (j < 5 ? ds[0].map((t) => ({ ...t })) : d)))}>Copiar a martes a viernes</button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="etiqueta">Modalidad</legend>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.videollamada} onChange={cambiar('videollamada')} /> Videollamada</label>
        {f.videollamada && (
          <Campo id="linkVideollamada" etiqueta="Link de tu sala" ayuda="Tu sala de Meet, Zoom o Teams. Todos los clientes reciben el mismo link: activa la sala de espera para que nadie entre a la reunión de otro.">
            <input id="linkVideollamada" type="url" maxLength={500} placeholder="https://" className="input" value={f.linkVideollamada} onChange={cambiar('linkVideollamada')} />
          </Campo>
        )}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.presencial} onChange={cambiar('presencial')} /> Presencial</label>
        {f.presencial && (
          <Campo id="direccion" etiqueta="Dirección">
            <input id="direccion" maxLength={255} className="input" value={f.direccion} onChange={cambiar('direccion')} />
          </Campo>
        )}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        {NUMEROS.map((n) => (
          <Campo key={n.campo} id={n.campo} etiqueta={n.etiqueta}>
            <input id={n.campo} type="number" required min={n.min} max={n.max} step={n.paso} className="input" value={f[n.campo]} onChange={cambiar(n.campo)} />
          </Campo>
        ))}
      </div>

      {error && <p role="alert" className="rounded-lg bg-error-50 px-4 py-3 text-sm text-error-700">{error}</p>}
      <button type="submit" className="btn-primary" disabled={guardando}>{guardando && <Spinner />}Guardar horarios</button>
    </form>
  );
}

const BLOQUEO_VACIO = { desdeFecha: '', desdeHora: '00:00', hastaFecha: '', hastaHora: '23:59', motivo: '' };

function Bloqueos({ inicial, abogadoId }) {
  const [bloqueos, setBloqueos] = useState(inicial);
  const [f, setF] = useState(BLOQUEO_VACIO);
  const [ocupado, setOcupado] = useState(false);
  const cambiar = (campo) => (e) => setF((x) => ({ ...x, [campo]: e.target.value }));

  const accion = async (fn, alTerminar) => {
    setOcupado(true);
    try {
      const r = await fn();
      setBloqueos(r.bloqueos);
      toast.success(r.message, { duration: r.reunionesEnPeriodo ? 9000 : 3000 });
      alTerminar?.();
    } catch (err) {
      toast.error(mensajeError(err));
    } finally {
      setOcupado(false);
    }
  };

  const agregar = (e) => {
    e.preventDefault();
    accion(() => agenda.crearBloqueo({ ...f, hastaFecha: f.hastaFecha || f.desdeFecha }, abogadoId), () => setF(BLOQUEO_VACIO));
  };

  return (
    <section className="card space-y-4 p-5">
      <div>
        <h2 className="font-semibold text-secondary-900">Días y horas bloqueadas</h2>
        <p className="text-sm text-secondary-500">Vacaciones, audiencias o feriados: nadie puede reservar en esos períodos.</p>
      </div>
      {bloqueos.length > 0 && (
        <ul className="divide-y divide-secondary-100 text-sm">
          {bloqueos.map((b) => (
            <li key={b.id} className="flex items-center justify-between gap-3 py-2">
              <span>{fechaReunion(b.inicio)} hasta {fechaReunion(b.fin)}{b.motivo && <span className="text-secondary-500"> · {b.motivo}</span>}</span>
              <button type="button" className="text-error-600 hover:underline" disabled={ocupado} onClick={() => accion(() => agenda.eliminarBloqueo(b.id, abogadoId))}>Quitar</button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={agregar} className="grid gap-4 sm:grid-cols-2">
        <Campo id="desdeFecha" etiqueta="Desde">
          <div className="flex gap-2">
            <input id="desdeFecha" type="date" required className="input px-3" value={f.desdeFecha} onChange={cambiar('desdeFecha')} />
            <input type="time" required aria-label="Hora de inicio" className="input w-32 px-3" value={f.desdeHora} onChange={cambiar('desdeHora')} />
          </div>
        </Campo>
        <Campo id="hastaFecha" etiqueta="Hasta" ayuda="Vacío: el mismo día">
          <div className="flex gap-2">
            <input id="hastaFecha" type="date" min={f.desdeFecha} className="input px-3" value={f.hastaFecha} onChange={cambiar('hastaFecha')} />
            <input type="time" required aria-label="Hora de término" className="input w-32 px-3" value={f.hastaHora} onChange={cambiar('hastaHora')} />
          </div>
        </Campo>
        <Campo id="motivoBloqueo" etiqueta="Motivo" opcional ayuda="Solo lo ve el estudio">
          <input id="motivoBloqueo" maxLength={150} className="input" value={f.motivo} onChange={cambiar('motivo')} />
        </Campo>
        <div className="sm:col-span-2"><button type="submit" className="btn-secondary" disabled={ocupado}>Bloquear período</button></div>
      </form>
    </section>
  );
}
