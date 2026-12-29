import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { cotizaciones } from '../../services/estudio';
import { useCarga } from '../../hooks/useCarga';
import { ESTADOS_COTIZACION, textoPlanes } from '../../domain/cotizaciones';
import { ABONO_PAGADO } from '../../domain/pagos';
import { formatearMonto, formatearFecha } from '../../utils/formato';
import { Cargando, ErrorCarga, EstadoVacio, Insignia, Pestanas } from '../../components/ui/Basicos';
import EncabezadoPagina from '../../components/ui/EncabezadoPagina';
import Paginacion from '../../components/panel/Paginacion';
import NuevaCotizacion from '../../components/panel/NuevaCotizacion';

const PESTANAS = [
  { valor: '', etiqueta: 'Todas' },
  { valor: 'borrador', etiqueta: 'Borradores' },
  { valor: 'enviada,vista', etiqueta: 'Esperando respuesta' },
  { valor: 'aprobada', etiqueta: 'Aprobadas' },
  { valor: 'rechazada', etiqueta: 'Rechazadas' },
  { valor: 'vencida', etiqueta: 'Vencidas' },
  { valor: 'anulada', etiqueta: 'Anuladas' },
];

export default function ListaCotizaciones() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [nueva, setNueva] = useState(false);
  const filtros = Object.fromEntries(params.entries());
  const { datos, cargando, error, recargar } = useCarga(() => cotizaciones.listar({ limite: 25, ...filtros }), [params.toString()]);

  const cambiar = (campo, valor) => {
    const p = new URLSearchParams(params);
    if (valor) p.set(campo, valor); else p.delete(campo);
    if (campo !== 'pagina') p.delete('pagina');
    setParams(p);
  };

  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo="Cotizaciones" descripcion="Por estado, con seguimiento de lectura y vencimiento"
        acciones={<button type="button" className="btn-acento" onClick={() => setNueva(true)}>Nueva cotización</button>} />
      <Pestanas etiqueta="Estado" opciones={PESTANAS} valor={filtros.estado || ''} onCambiar={(v) => cambiar('estado', v)} />
      <form onSubmit={(e) => { e.preventDefault(); cambiar('q', q.trim()); }} className="max-w-md">
        <label htmlFor="q" className="sr-only">Buscar</label>
        <input id="q" className="input" placeholder="Buscar por código, cliente o título" value={q} onChange={(e) => setQ(e.target.value)} />
      </form>
      {cargando ? <Cargando /> : error ? <ErrorCarga mensaje={error} onReintentar={recargar} /> : !datos.cotizaciones.length ? (
        <EstadoVacio titulo="No hay cotizaciones aquí" descripcion="Créalas desde una consulta o en blanco." />
      ) : (
        <>
          <div className="card overflow-x-auto">
            <table className="tabla">
              <thead><tr><th>Código</th><th>Cliente / título</th><th className="text-right">Total</th><th>Estado</th><th>Enviada</th><th>Vista</th><th>Vence</th><th>Abogado</th></tr></thead>
              <tbody>
                {datos.cotizaciones.map((c) => (
                  <tr key={c.id} className="hover:bg-secondary-50">
                    <td className="whitespace-nowrap"><Link to={`/panel/cotizaciones/${c.id}`} className="font-medium text-primary-700 hover:underline">{c.codigo}</Link>{c.version > 1 && <span className="ml-1 text-xs text-secondary-500">v{c.version}</span>}</td>
                    <td><p className="font-medium text-secondary-900">{c.nombreCliente}</p><p className="text-xs text-secondary-500">{c.titulo}</p></td>
                    <td className="whitespace-nowrap text-right font-medium">{formatearMonto(c.total, c.moneda)}{textoPlanes(c) && <p className="text-xs font-normal text-secondary-500">{textoPlanes(c)}</p>}</td>
                    <td><div className="flex flex-col items-start gap-1"><Insignia clase={ESTADOS_COTIZACION[c.estado]?.clase}>{ESTADOS_COTIZACION[c.estado]?.etiqueta}</Insignia>{c.abonoPagado && <Insignia clase={ABONO_PAGADO.clase}>{ABONO_PAGADO.etiqueta}</Insignia>}</div></td>
                    <td className="whitespace-nowrap">{formatearFecha(c.fechaEnvio)}</td>
                    <td className="whitespace-nowrap">{c.fechaPrimeraVista ? formatearFecha(c.fechaPrimeraVista) : <span className="text-secondary-400">No</span>}</td>
                    <td className="whitespace-nowrap">{formatearFecha(c.fechaVencimiento)}</td>
                    <td>{c.abogadoNombre}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacion paginacion={datos.paginacion} onCambiar={(p) => cambiar('pagina', String(p))} />
        </>
      )}
      <NuevaCotizacion abierto={nueva} onCerrar={() => setNueva(false)} />
    </div>
  );
}
