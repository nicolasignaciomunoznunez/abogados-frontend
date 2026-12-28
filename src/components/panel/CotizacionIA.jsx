import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { consultas, cotizaciones } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import { FORMAS_PAGO, calcularTotales, precioHonorarios } from '../../domain/cotizaciones';
import { formatearMonto } from '../../utils/formato';
import Modal, { PieModal } from '../ui/Modal';
import { Cargando, ErrorCarga } from '../ui/Basicos';
import AvisosIA from './AvisosIA';

function ItemsPropuestos({ items, moneda }) {
  return (
    <ul className="divide-y divide-secondary-200 rounded-lg border border-secondary-200">
      {items.map((it, i) => (
        <li key={i} className="flex items-center gap-3 px-3 py-2">
          <span className="flex-1">{it.descripcion}{it.cantidad !== 1 && ` × ${it.cantidad}`}</span>
          <span className="whitespace-nowrap font-medium">{it.precioUnitario ? formatearMonto(it.cantidad * it.precioUnitario, moneda) : 'Sin precio fijo'}</span>
        </li>
      ))}
      {!items.length && <li className="px-3 py-2 text-secondary-500">Sin ítems sugeridos.</li>}
    </ul>
  );
}

/**
 * Propuesta de cotización de la IA. "Crear borrador" la abre en el editor, donde se corrige
 * y se envía como siempre. Los avisos quedan en las notas internas del borrador.
 * Montar solo cuando se abre: pide la propuesta al montarse.
 */
export default function CotizacionIA({ consultaId, onCerrar }) {
  const navegar = useNavigate();
  const [estado, setEstado] = useState({ datos: null, error: null });
  const [conPlanes, setConPlanes] = useState(false);
  const [creando, setCreando] = useState(false);
  const pedida = useRef(false);

  const pedir = async (planes = conPlanes) => {
    setConPlanes(planes);
    setEstado({ datos: null, error: null });
    try {
      setEstado({ datos: await consultas.sugerirCotizacion(consultaId, { conPlanes: planes }), error: null });
    } catch (err) {
      setEstado({ datos: null, error: mensajeError(err) });
    }
  };

  // El ref evita pedirla (y pagarla) dos veces con StrictMode
  useEffect(() => {
    if (pedida.current) return;
    pedida.current = true;
    pedir();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { datos, error } = estado;
  const p = datos?.propuesta;
  const precio = (plan) => precioHonorarios({ ...plan, total: calcularTotales(plan.items, 0, p.moneda).total }, formatearMonto, p.moneda);

  const crear = async () => {
    setCreando(true);
    try {
      const notas = datos.revisar.length ? `Sugerida por IA. Revisar:\n${datos.revisar.map((r) => `- ${r}`).join('\n')}`.slice(0, 5000) : 'Sugerida por IA.';
      const r = await cotizaciones.crear({ ...p, consultaId, notasInternas: notas });
      toast.success('Borrador creado: revísalo antes de enviar');
      navegar(`/panel/cotizaciones/${r.cotizacion.id}`);
    } catch (err) {
      toast.error(mensajeError(err));
      setCreando(false);
    }
  };

  return (
    <Modal abierto onCerrar={onCerrar} titulo="Cotización sugerida por la IA" subtitulo="No se envía nada: se abre como borrador en el editor." ancho="lg"
      pie={<PieModal onCancelar={onCerrar} deshabilitado={creando}><button type="button" className="btn-primary" onClick={crear} disabled={!p || creando}>Crear borrador</button></PieModal>}>
      {error && <ErrorCarga mensaje={error} onReintentar={() => pedir()} />}
      {!p && !error && <Cargando texto="Preparando la propuesta…" />}
      {p && (
        <div className="space-y-4 text-sm">
          <AvisosIA revisar={datos.revisar} enviado={datos.enviado} />
          <div>
            <h3 className="font-semibold text-secondary-900">{p.titulo}</h3>
            <p className="mt-1 whitespace-pre-line text-secondary-700">{p.descripcionCaso}</p>
          </div>
          {p.planes ? (
            <ul className="space-y-3">
              {p.planes.map((plan) => (
                <li key={plan.nombre}>
                  <p className="flex justify-between gap-3 font-semibold text-secondary-900"><span>{plan.nombre}</span><span>{precio(plan)}</span></p>
                  <p className="mb-1 text-secondary-600">{plan.descripcion}</p>
                  <ItemsPropuestos items={plan.items} moneda={p.moneda} />
                </li>
              ))}
            </ul>
          ) : <ItemsPropuestos items={p.items} moneda={p.moneda} />}
          <button type="button" className="btn-secondary" onClick={() => pedir(!p.planes)} disabled={creando}>{p.planes ? 'Proponer un solo precio' : 'Proponer planes para elegir'}</button>
          <dl className="space-y-1">
            {!p.planes && <div><dt className="inline text-secondary-500">Total con precios del catálogo: </dt><dd className="inline font-semibold">{formatearMonto(calcularTotales(p.items, 0, p.moneda).total, p.moneda)}</dd></div>}
            {!p.planes && <div><dt className="inline text-secondary-500">Forma de pago: </dt><dd className="inline">{FORMAS_PAGO[p.formaPago]}{p.porcentajeLitis ? ` · ${p.porcentajeLitis}%` : ''}</dd></div>}
            {p.gastosNoIncluidos && <div><dt className="inline text-secondary-500">Gastos no incluidos: </dt><dd className="inline">{p.gastosNoIncluidos}</dd></div>}
          </dl>
        </div>
      )}
    </Modal>
  );
}
