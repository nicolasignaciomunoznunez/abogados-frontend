import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { casos, cotizaciones } from '../../services/estudio';
import { useCarga } from '../../hooks/useCarga';
import { useAuthStore } from '../../stores/authStore';
import { ESTADOS_CASO } from '../../domain/casos';
import { ESTADOS_COTIZACION, conPlan, planPrincipal } from '../../domain/cotizaciones';
import { ABONO_PAGADO } from '../../domain/pagos';
import { formatearMonto, formatearFecha } from '../../utils/formato';
import { Cargando, ErrorCarga, EstadoVacio, Insignia } from '../../components/ui/Basicos';
import ComprobanteAbono from '../../components/ComprobanteAbono';
import ElegirPlan from '../../components/ElegirPlan';
import ResumenCotizacion from '../../components/ResumenCotizacion';
import Modal from '../../components/ui/Modal';

// El cliente con cuenta ve sus casos y cotizaciones (por cuenta o por email). Aprobar se hace con el link del correo.
export default function MiCuenta() {
  const { usuario, salir } = useAuthStore();
  const navegar = useNavigate();
  const { datos, cargando, error, recargar } = useCarga(() => cotizaciones.listar({ limite: 100 }));
  const misCasos = useCarga(() => casos.listar({ limite: 100 }));
  const [detalle, setDetalle] = useState(null);
  const [planId, setPlanId] = useState(null);
  const plan = detalle && !detalle.planElegido ? detalle.planes?.find((p) => p.id === planId) || planPrincipal(detalle.planes) : null;

  const abrir = async (id) => {
    const r = await cotizaciones.obtener(id).catch(() => null);
    if (r) setDetalle(r.cotizacion);
  };

  return (
    <div className="contenedor py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-semibold text-primary-900">Hola, {usuario?.nombre}</h1>
          <p className="text-sm text-secondary-500">{usuario?.email}</p>
        </div>
        <div className="flex gap-2">
          <Link to="/cotizar" className="btn-acento">Nueva consulta</Link>
          <button type="button" className="btn-secondary" onClick={async () => { await salir(); navegar('/'); }}>Cerrar sesión</button>
        </div>
      </div>

      {misCasos.error && <div className="mt-10"><ErrorCarga mensaje={misCasos.error} onReintentar={misCasos.recargar} /></div>}
      {misCasos.datos?.casos.length > 0 && (
        <>
          <h2 className="mt-10 font-heading text-xl font-semibold text-primary-900">Mis casos</h2>
          <ul className="mt-4 space-y-3">
            {misCasos.datos.casos.map((c) => (
              <li key={c.id}>
                <Link to={`/mi-cuenta/casos/${c.id}`} className="card flex flex-wrap items-center justify-between gap-3 p-4 hover:border-primary-400">
                  <span>
                    <span className="block font-medium text-secondary-900">{c.titulo}</span>
                    <span className="text-sm text-secondary-500">{c.codigo} · {c.abogado}{c.proximaFecha ? ` · próxima fecha ${formatearFecha(c.proximaFecha)}` : ''}</span>
                  </span>
                  <Insignia clase={ESTADOS_CASO[c.estado]?.clase}>{ESTADOS_CASO[c.estado]?.etiqueta}</Insignia>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2 className="mt-10 font-heading text-xl font-semibold text-primary-900">Mis cotizaciones</h2>
      <div className="mt-4">
        {cargando ? <Cargando /> : error ? <ErrorCarga mensaje={error} onReintentar={recargar} /> : !datos.cotizaciones.length ? (
          <EstadoVacio titulo="Aún no tienes cotizaciones" descripcion="Cuando te enviemos una, aparecerá aquí y en tu correo." />
        ) : (
          <ul className="space-y-3">
            {datos.cotizaciones.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => abrir(c.id)} className="card flex w-full flex-wrap items-center justify-between gap-3 p-4 text-left hover:border-primary-400">
                  <span>
                    <span className="block font-medium text-secondary-900">{c.titulo}</span>
                    <span className="text-sm text-secondary-500">{c.codigo} · enviada {formatearFecha(c.fechaEnvio)} · vence {formatearFecha(c.fechaVencimiento)}</span>
                  </span>
                  <span className="flex flex-wrap items-center gap-3">
                    <span className="font-semibold">{c.numeroPlanes > 0 && !c.planElegido ? `${c.numeroPlanes} planes` : formatearMonto(c.total, c.moneda)}</span>
                    <Insignia clase={ESTADOS_COTIZACION[c.estado]?.clase}>{ESTADOS_COTIZACION[c.estado]?.etiqueta}</Insignia>
                    {c.abonoPagado && <Insignia clase={ABONO_PAGADO.clase}>{ABONO_PAGADO.etiqueta}</Insignia>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Modal abierto={!!detalle} onCerrar={() => setDetalle(null)} titulo={detalle?.titulo} antetitulo={detalle?.codigo} ancho="lg">
        {detalle && (
          <>
            {plan && <div className="mb-6"><ElegirPlan planes={detalle.planes} moneda={detalle.moneda} elegidoId={plan.id} onElegir={setPlanId} /></div>}
            <ResumenCotizacion cotizacion={conPlan(detalle, plan)} />
            {detalle.abono?.estado === 'pagado' && <ComprobanteAbono abono={detalle.abono} />}
            {['enviada', 'vista'].includes(detalle.estado) && (
              <p className="mt-6 rounded-lg bg-acento-50 px-4 py-3 text-sm text-acento-900">Para aprobar o rechazar, usa el botón del correo que te enviamos con esta cotización.</p>
            )}
          </>
        )}
      </Modal>
    </div>
  );
}
