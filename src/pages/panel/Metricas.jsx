import { useState } from 'react';
import { Link } from 'react-router-dom';
import { metricas } from '../../services/estudio';
import { useCarga } from '../../hooks/useCarga';
import { ESTADOS_CONSULTA } from '../../domain/consultas';
import { ESTADOS_COTIZACION } from '../../domain/cotizaciones';
import { duracion, formatearMonto, formatearFecha } from '../../utils/formato';
import { Cargando, ErrorCarga, Insignia } from '../../components/ui/Basicos';
import EncabezadoPagina from '../../components/ui/EncabezadoPagina';

// La API entrega porcentajes (66.7 = 66,7%)
const pct = (v) => (v === null || v === undefined ? '-' : `${String(v).replace('.', ',')}%`);
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const mesCorto = (m) => { const [a, n] = m.split('-'); return `${MESES[Number(n) - 1]} ${a.slice(2)}`; };

function Tarjeta({ titulo, valor, detalle }) {
  return (
    <div className="stat-card">
      <p className="text-xs font-medium uppercase tracking-wide text-secondary-500">{titulo}</p>
      <p className="mt-1 text-2xl font-semibold text-secondary-900">{valor}</p>
      {detalle && <p className="text-xs text-secondary-500">{detalle}</p>}
    </div>
  );
}

// Barra horizontal simple: valor relativo al máximo de la serie
function Barra({ etiqueta, valor, maximo, texto, clase = 'bg-primary-600' }) {
  const ancho = maximo > 0 ? Math.max(2, (valor / maximo) * 100) : 0;
  return (
    <div className="grid grid-cols-[minmax(0,10rem)_1fr_auto] items-center gap-3 text-sm">
      <span className="truncate text-secondary-700">{etiqueta}</span>
      <span className="h-2.5 rounded-full bg-secondary-100"><span className={`block h-2.5 rounded-full ${clase}`} style={{ width: `${ancho}%` }} /></span>
      <span className="text-right tabular-nums text-secondary-900">{texto ?? valor}</span>
    </div>
  );
}

const haceDias = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);

export default function Metricas() {
  const [rango, setRango] = useState({ desde: haceDias(90), hasta: haceDias(0) });
  const { datos, cargando, error, recargar } = useCarga(() => metricas.resumen(rango), [rango.desde, rango.hasta]);

  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo="Métricas" descripcion="Rapidez de respuesta, conversión y montos"
        acciones={(
          <div className="flex items-end gap-2">
            <div><label htmlFor="desde" className="etiqueta">Desde</label><input id="desde" type="date" className="input px-2" value={rango.desde} onChange={(e) => setRango((r) => ({ ...r, desde: e.target.value }))} /></div>
            <div><label htmlFor="hasta" className="etiqueta">Hasta</label><input id="hasta" type="date" className="input px-2" value={rango.hasta} onChange={(e) => setRango((r) => ({ ...r, hasta: e.target.value }))} /></div>
          </div>
        )} />
      {cargando ? <Cargando /> : error ? <ErrorCarga mensaje={error} onReintentar={recargar} /> : <Contenido d={datos} />}
    </div>
  );
}

function Contenido({ d }) {
  const pr = d.primeraRespuesta;
  const cv = d.conversion;
  const maxArea = Math.max(0, ...d.consultasPorArea.map((a) => a.consultas));
  const estados = Object.entries(d.consultasPorEstado);
  const maxEstado = Math.max(0, ...estados.map(([, n]) => n));
  const monedas = [...new Set(d.montosPorMes.map((f) => f.moneda))];

  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tarjeta titulo="Primera respuesta" valor={pr.minutosPromedio != null ? duracion(pr.minutosPromedio) : '-'} detalle={`promedio · plazo ${pr.horasPrometidas} h`} />
        <Tarjeta titulo="Dentro del plazo" valor={pct(pr.porcentajeDentroDelPlazo)} detalle={`${pr.respondidas} de ${pr.consultas} respondidas`} />
        <Tarjeta titulo="Consulta → cotización" valor={pct(cv.tasaConsultaACotizacion)} detalle={`${cv.cotizadas} cotizadas de ${cv.consultas}`} />
        <Tarjeta titulo="Cotización → aprobada" valor={pct(cv.tasaCotizacionAAprobada)} detalle={`${cv.aprobadas} aprobadas · total ${pct(cv.tasaTotal)}`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card space-y-3 p-5">
          <h2 className="font-semibold text-secondary-900">Consultas por área</h2>
          {d.consultasPorArea.length ? d.consultasPorArea.map((a) => (
            <Barra key={a.areaId ?? 'sin'} etiqueta={a.area || 'Sin área'} valor={a.consultas} maximo={maxArea}
              texto={`${a.consultas}${a.minutosPromedio != null ? ` · ${duracion(a.minutosPromedio)}` : ''}`} />
          )) : <p className="text-sm text-secondary-500">Sin consultas en el período.</p>}
        </section>
        <section className="card space-y-3 p-5">
          <h2 className="font-semibold text-secondary-900">Consultas por estado</h2>
          {estados.length ? estados.map(([e, n]) => (
            <Barra key={e} etiqueta={ESTADOS_CONSULTA[e]?.etiqueta || e} valor={n} maximo={maxEstado} clase="bg-acento-500" />
          )) : <p className="text-sm text-secondary-500">Sin consultas en el período.</p>}
        </section>
      </div>

      <section className="card p-5">
        <h2 className="font-semibold text-secondary-900">Montos cotizados y aprobados por mes</h2>
        {!d.montosPorMes.length ? <p className="mt-2 text-sm text-secondary-500">Sin cotizaciones enviadas en el período.</p> : monedas.map((moneda) => {
          const filas = d.montosPorMes.filter((f) => f.moneda === moneda);
          const max = Math.max(0, ...filas.map((f) => f.cotizado));
          return (
            <div key={moneda} className="mt-4">
              <p className="mb-2 text-xs font-semibold text-secondary-500">{moneda}</p>
              <div className="space-y-3">
                {filas.map((f) => (
                  <div key={f.mes} className="space-y-1">
                    <Barra etiqueta={`${mesCorto(f.mes)} cotizado`} valor={f.cotizado} maximo={max} texto={`${formatearMonto(f.cotizado, moneda)} (${f.cotizaciones})`} />
                    <Barra etiqueta="aprobado" valor={f.aprobado} maximo={max} clase="bg-success-500" texto={`${formatearMonto(f.aprobado, moneda)} (${f.aprobadas})`} />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      <section className="card p-5">
        <h2 className="font-semibold text-secondary-900">Cotizaciones que vencen en 7 días</h2>
        {!d.porVencer.length ? <p className="mt-2 text-sm text-secondary-500">Ninguna.</p> : (
          <div className="mt-3 overflow-x-auto">
            <table className="tabla">
              <thead><tr><th>Código</th><th>Cliente</th><th className="text-right">Total</th><th>Estado</th><th>Vence</th><th>Abogado</th></tr></thead>
              <tbody>
                {d.porVencer.map((c) => (
                  <tr key={c.id}>
                    <td><Link to={`/panel/cotizaciones/${c.id}`} className="font-medium text-primary-700 hover:underline">{c.codigo}</Link></td>
                    <td>{c.nombreCliente}</td>
                    <td className="text-right">{formatearMonto(c.total, c.moneda)}</td>
                    <td><Insignia clase={ESTADOS_COTIZACION[c.estado]?.clase}>{ESTADOS_COTIZACION[c.estado]?.etiqueta}</Insignia>{!c.fechaPrimeraVista && <span className="ml-2 text-xs text-warning-700">no la ha abierto</span>}</td>
                    <td className="whitespace-nowrap">{formatearFecha(c.fechaVencimiento)} ({c.diasRestantes === 0 ? 'hoy' : `${c.diasRestantes} d`})</td>
                    <td>{c.abogadoNombre}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
