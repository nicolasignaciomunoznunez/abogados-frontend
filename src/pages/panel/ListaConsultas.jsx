import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { consultas } from '../../services/estudio';
import { useCarga } from '../../hooks/useCarga';
import { useEstudioStore } from '../../stores/estudioStore';
import { useAuthStore } from '../../stores/authStore';
import { ESTADOS_CONSULTA, URGENCIAS } from '../../domain/consultas';
import { formatearFechaHora } from '../../utils/formato';
import { Cargando, ErrorCarga, EstadoVacio, Insignia } from '../../components/ui/Basicos';
import EncabezadoPagina from '../../components/ui/EncabezadoPagina';
import Paginacion from '../../components/panel/Paginacion';

export default function ListaConsultas() {
  const areas = useEstudioStore((s) => s.areas);
  const usuario = useAuthStore((s) => s.usuario);
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const filtros = Object.fromEntries(params.entries());
  const { datos, cargando, error, recargar } = useCarga(() => consultas.listar({ limite: 25, ...filtros }), [params.toString()]);

  const cambiar = (campo, valor) => {
    const p = new URLSearchParams(params);
    if (valor) p.set(campo, valor); else p.delete(campo);
    if (campo !== 'pagina') p.delete('pagina');
    setParams(p);
  };

  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo="Consultas" descripcion="Todas las consultas, con filtros" />
      <div className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
        <form className="lg:col-span-2" onSubmit={(e) => { e.preventDefault(); cambiar('q', q.trim()); }}>
          <label htmlFor="q" className="etiqueta">Buscar</label>
          <input id="q" className="input" placeholder="Nombre, email, código o texto" value={q} onChange={(e) => setQ(e.target.value)} />
        </form>
        <div>
          <label htmlFor="estado" className="etiqueta">Estado</label>
          <select id="estado" className="input" value={filtros.estado || ''} onChange={(e) => cambiar('estado', e.target.value)}>
            <option value="">Todos</option>
            {Object.entries(ESTADOS_CONSULTA).map(([v, e]) => <option key={v} value={v}>{e.etiqueta}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="area" className="etiqueta">Área</label>
          <select id="area" className="input" value={filtros.areaId || ''} onChange={(e) => cambiar('areaId', e.target.value)}>
            <option value="">Todas</option>
            {areas.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="asignado" className="etiqueta">Asignada a</label>
          <select id="asignado" className="input" value={filtros.asignado || ''} onChange={(e) => cambiar('asignado', e.target.value)}>
            <option value="">Cualquiera</option>
            <option value={usuario?.id}>A mí</option>
            <option value="sin">Sin asignar</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="desde" className="etiqueta">Desde</label>
            <input id="desde" type="date" className="input px-2" value={filtros.desde || ''} onChange={(e) => cambiar('desde', e.target.value)} />
          </div>
          <div>
            <label htmlFor="hasta" className="etiqueta">Hasta</label>
            <input id="hasta" type="date" className="input px-2" value={filtros.hasta || ''} onChange={(e) => cambiar('hasta', e.target.value)} />
          </div>
        </div>
      </div>

      {cargando ? <Cargando /> : error ? <ErrorCarga mensaje={error} onReintentar={recargar} /> : !datos.consultas.length ? (
        <EstadoVacio titulo="Sin consultas" descripcion="Prueba con otros filtros." />
      ) : (
        <>
          <div className="card overflow-x-auto">
            <table className="tabla">
              <thead><tr><th>Código</th><th>Cliente</th><th>Área / servicio</th><th>Urgencia</th><th>Asignada</th><th>Estado</th><th>Recibida</th></tr></thead>
              <tbody>
                {datos.consultas.map((c) => (
                  <tr key={c.id} className="hover:bg-secondary-50">
                    <td className="whitespace-nowrap"><Link to={`/panel/consultas/${c.id}`} className="font-medium text-primary-700 hover:underline">{c.codigo}</Link></td>
                    <td><p className="font-medium text-secondary-900">{c.nombre}</p><p className="text-xs text-secondary-500">{c.email}</p></td>
                    <td><p>{c.areaNombre || '-'}</p><p className="text-xs text-secondary-500">{c.servicioNombre || ''}</p></td>
                    <td className={URGENCIAS[c.urgencia]?.clase}>{URGENCIAS[c.urgencia]?.etiqueta}</td>
                    <td>{c.abogadoNombre || <span className="text-secondary-400">Sin asignar</span>}</td>
                    <td><Insignia clase={ESTADOS_CONSULTA[c.estado]?.clase}>{ESTADOS_CONSULTA[c.estado]?.etiqueta}</Insignia></td>
                    <td className="whitespace-nowrap text-secondary-500">{formatearFechaHora(c.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacion paginacion={datos.paginacion} onCambiar={(p) => cambiar('pagina', String(p))} />
        </>
      )}
    </div>
  );
}
