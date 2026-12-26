import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { casos } from '../../services/estudio';
import { useCarga } from '../../hooks/useCarga';
import { ESTADOS_CASO } from '../../domain/casos';
import { formatearFecha } from '../../utils/formato';
import { Cargando, ErrorCarga, EstadoVacio, Insignia, Pestanas } from '../../components/ui/Basicos';
import EncabezadoPagina from '../../components/ui/EncabezadoPagina';
import Paginacion from '../../components/panel/Paginacion';

const PESTANAS = [{ valor: '', etiqueta: 'Todos' }, ...Object.entries(ESTADOS_CASO).map(([valor, e]) => ({ valor, etiqueta: e.etiqueta }))];

export default function ListaCasos() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const filtros = Object.fromEntries(params.entries());
  const { datos, cargando, error, recargar } = useCarga(() => casos.listar({ limite: 25, ...filtros }), [params.toString()]);

  const cambiar = (campo, valor) => {
    const p = new URLSearchParams(params);
    if (valor) p.set(campo, valor); else p.delete(campo);
    if (campo !== 'pagina') p.delete('pagina');
    setParams(p);
  };

  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo="Casos" descripcion="Se abren solos cuando el cliente aprueba la cotización. Primero los que tienen una fecha más cerca." />
      <Pestanas etiqueta="Estado" opciones={PESTANAS} valor={filtros.estado || ''} onCambiar={(v) => cambiar('estado', v)} />
      <form onSubmit={(e) => { e.preventDefault(); cambiar('q', q.trim()); }} className="max-w-md">
        <label htmlFor="q" className="sr-only">Buscar</label>
        <input id="q" className="input" placeholder="Buscar por código, cliente, título o rol" value={q} onChange={(e) => setQ(e.target.value)} />
      </form>
      {cargando ? <Cargando /> : error ? <ErrorCarga mensaje={error} onReintentar={recargar} /> : !datos.casos.length ? (
        <EstadoVacio titulo="No hay casos aquí" descripcion="Para una cotización aprobada antes de tener el portal, ábrelo desde la cotización." />
      ) : (
        <>
          <div className="card overflow-x-auto">
            <table className="tabla">
              <thead><tr><th>Código</th><th>Cliente / título</th><th>Estado</th><th>Próxima fecha</th><th>Rol</th><th>Abogado</th></tr></thead>
              <tbody>
                {datos.casos.map((c) => (
                  <tr key={c.id} className="hover:bg-secondary-50">
                    <td className="whitespace-nowrap"><Link to={`/panel/casos/${c.id}`} className="font-medium text-primary-700 hover:underline">{c.codigo}</Link></td>
                    <td><p className="font-medium text-secondary-900">{c.nombreCliente}</p><p className="text-xs text-secondary-500">{c.titulo}</p></td>
                    <td className="whitespace-nowrap"><Insignia clase={ESTADOS_CASO[c.estado]?.clase}>{ESTADOS_CASO[c.estado]?.etiqueta}</Insignia></td>
                    <td className="whitespace-nowrap">{formatearFecha(c.proximaFecha)}</td>
                    <td className="whitespace-nowrap">{c.rolCausa || '-'}</td>
                    <td>{c.abogadoNombre}</td>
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
