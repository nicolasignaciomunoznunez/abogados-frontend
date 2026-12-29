import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { clsx } from 'clsx';
import { consultas } from '../../services/estudio';
import { useCarga } from '../../hooks/useCarga';
import { ESTADOS_CONSULTA, URGENCIAS, SEMAFORO, avanzarBandeja } from '../../domain/consultas';
import { NIVEL_PLAZO, cuantoFalta } from '../../domain/plazos';
import { duracion, tiempoRelativo } from '../../utils/formato';
import { Cargando, ErrorCarga, EstadoVacio, Insignia } from '../../components/ui/Basicos';
import EncabezadoPagina from '../../components/ui/EncabezadoPagina';
import Semaforo from '../../components/panel/Semaforo';

const CADA_MS = 60000;

// Bandeja: consultas abiertas, primero las que tienen un plazo legal por vencer, luego las sin responder primero y ordenadas por tiempo de espera
export default function Bandeja() {
  const ultima = useRef(null); // { datos, leida }: la última lista completa que mandó la API
  const { datos, cargando, error, recargar } = useCarga(async () => {
    const previa = ultima.current;
    const r = await consultas.bandeja(previa?.datos.marca);
    if (r.sinCambios) return avanzarBandeja(previa.datos, Math.floor((Date.now() - previa.leida) / 60000));
    ultima.current = { datos: r, leida: Date.now() };
    return r;
  });

  // Las consultas nuevas aparecen solas mientras la bandeja está a la vista
  useEffect(() => {
    const id = setInterval(() => { if (!document.hidden) recargar({ silenciosa: true }); }, CADA_MS);
    return () => clearInterval(id);
  }, [recargar]);

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Bandeja"
        descripcion={datos ? `${datos.sinResponder} sin responder · plazo de respuesta ${datos.horasRespuesta} h` : 'Consultas abiertas'}
        acciones={<button type="button" className="btn-secondary" onClick={() => { ultima.current = null; recargar(); }}>Actualizar</button>}
      />
      <div className="flex flex-wrap gap-4 text-xs text-secondary-600">
        {Object.entries(SEMAFORO).map(([k, s]) => (
          <span key={k} className="flex items-center gap-1.5"><span className={clsx('h-2.5 w-2.5 rounded-full', s.clase)} />{s.etiqueta}</span>
        ))}
      </div>
      {cargando ? <Cargando /> : error ? <ErrorCarga mensaje={error} onReintentar={recargar} /> : !datos.consultas.length ? (
        <EstadoVacio titulo="Bandeja al día" descripcion="No hay consultas abiertas." />
      ) : (
        <ul className="space-y-2">
          {datos.consultas.map((c) => (
            <li key={c.id}>
              <Link to={`/panel/consultas/${c.id}`} className={clsx('card flex flex-col gap-2 p-4 hover:border-primary-400 sm:flex-row sm:items-center', (c.semaforo === 'rojo' || c.plazo?.nivel === 'critico') && 'border-l-4 border-l-error-500')}>
                <div className="flex items-center gap-3 sm:w-40">
                  <Semaforo valor={c.semaforo} />
                  <span className="text-sm font-medium text-secondary-900">{c.semaforo === 'respondida' ? 'Respondida' : duracion(c.minutosEspera)}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-secondary-900">
                    {c.nombre} <span className="font-normal text-secondary-500">· {c.codigo}</span>
                  </p>
                  <p className="truncate text-sm text-secondary-600">{c.descripcion}</p>
                  {c.plazo && (
                    <p className="mt-1.5"><Insignia clase={NIVEL_PLAZO[c.plazo.nivel]}>{c.plazo.titulo}: {cuantoFalta(c.plazo.dias)}</Insignia></p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs sm:justify-end">
                  {c.clienteEscribio && <Insignia clase="bg-acento-100 text-acento-800">Mensaje nuevo</Insignia>}
                  <span className={URGENCIAS[c.urgencia]?.clase}>Urgencia {URGENCIAS[c.urgencia]?.etiqueta.toLowerCase()}</span>
                  <span className="text-secondary-500">{c.areaNombre || 'Sin área'}</span>
                  <span className="text-secondary-500">{c.abogadoNombre || 'Sin asignar'}</span>
                  <Insignia clase={ESTADOS_CONSULTA[c.estado]?.clase}>{ESTADOS_CONSULTA[c.estado]?.etiqueta}</Insignia>
                  <span className="text-secondary-400">{tiempoRelativo(c.createdAt)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
