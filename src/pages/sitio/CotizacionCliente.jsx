import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { publico } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import { useCarga } from '../../hooks/useCarga';
import { ESTADOS_COTIZACION, conPlan, planPrincipal, precioHonorarios } from '../../domain/cotizaciones';
import { ABONO_PAGADO } from '../../domain/pagos';
import { formatearMonto, formatearFecha, formatearFechaHora } from '../../utils/formato';
import { Cargando, ErrorCarga, Insignia } from '../../components/ui/Basicos';
import ElegirPlan from '../../components/ElegirPlan';
import ResumenCotizacion from '../../components/ResumenCotizacion';
import AbonoCliente from '../../components/sitio/AbonoCliente';
import Modal, { PieModal } from '../../components/ui/Modal';
import Campo from '../../components/ui/Campo';
import Spinner from '../../components/ui/Spinner';
import BotonWhatsapp from '../../components/sitio/BotonWhatsapp';

// Página del link de la cotización: se ve sin login, se aprueba escribiendo el nombre o se rechaza con motivo
export default function CotizacionCliente() {
  const { codigo } = useParams();
  const [params] = useSearchParams();
  const t = params.get('t') || '';
  const { datos, cargando, error, setDatos, recargar } = useCarga(() => publico.cotizacion(codigo, t), [codigo, t]);
  const [modal, setModal] = useState(null); // 'aprobar' | 'rechazar'
  const [planId, setPlanId] = useState(null);
  const [nombre, setNombre] = useState('');
  const [acepta, setAcepta] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [errorModal, setErrorModal] = useState(null);

  if (cargando) return <Cargando />;
  if (error) return <div className="contenedor max-w-2xl py-16"><ErrorCarga mensaje={error} /></div>;
  const conPlanes = datos.cotizacion.planes?.length > 0 && !datos.cotizacion.planElegido;
  const plan = conPlanes ? datos.cotizacion.planes.find((p) => p.id === planId) || planPrincipal(datos.cotizacion.planes) : null;
  const c = conPlan(datos.cotizacion, plan);
  const estado = ESTADOS_COTIZACION[c.estado];

  const responder = async (e) => {
    e.preventDefault();
    setErrorModal(null);
    if (modal === 'aprobar' && (nombre.trim().length < 3 || !acepta)) {
      setErrorModal('Escribe tu nombre completo y acepta la cotización');
      return;
    }
    if (modal === 'rechazar' && !motivo.trim()) {
      setErrorModal('Cuéntanos brevemente por qué');
      return;
    }
    setEnviando(true);
    try {
      const r = modal === 'aprobar' ? await publico.aprobar(codigo, t, nombre.trim(), plan?.id) : await publico.rechazar(codigo, t, motivo.trim());
      toast.success(r.message);
      setDatos({ cotizacion: r.cotizacion });
      setModal(null);
    } catch (err) {
      setErrorModal(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="contenedor max-w-4xl py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-secondary-500">Cotización {c.codigo}{c.version > 1 ? ` · versión ${c.version}` : ''}</p>
          <h1 className="font-heading text-3xl font-semibold text-primary-900">{c.titulo}</h1>
          <p className="mt-1 text-sm text-secondary-600">Para {c.nombreCliente}{c.abogadoNombre ? ` · Abogado: ${c.abogadoNombre}` : ''}</p>
        </div>
        <div className="flex gap-2">
          <Insignia clase={estado?.clase}>{estado?.etiqueta}</Insignia>
          {c.abono?.estado === 'pagado' && <Insignia clase={ABONO_PAGADO.clase}>{ABONO_PAGADO.etiqueta}</Insignia>}
        </div>
      </div>

      {plan && <div className="mt-8"><ElegirPlan planes={c.planes} moneda={c.moneda} elegidoId={plan.id} onElegir={setPlanId} /></div>}

      {/* Aprobada: lo que sigue (pagar, o el comprobante) va antes del detalle */}
      {c.estado === 'aprobada' && (
        <div className="mt-6 rounded-lg bg-success-50 px-4 py-3 text-sm text-success-800">
          <p>Aprobada por {c.aprobadaPorNombre} el {formatearFechaHora(c.fechaRespuesta)}. Tu abogado te contactará para los siguientes pasos.</p>
          {/* Solo viene al aprobar; después, el link está en el correo de confirmación */}
          {c.linkCaso && (
            <>
              <p className="mt-1">Ya puedes seguir los avances, documentos y fechas de tu caso en línea. También te mandamos el link por correo.</p>
              <a href={c.linkCaso} className="btn-primary mt-3">Ver mi caso</a>
            </>
          )}
        </div>
      )}
      {c.estado === 'aprobada' && (
        <AbonoCliente codigo={codigo} t={t} abono={c.abono} resultado={params.get('pago')} onActualizar={() => recargar({ silenciosa: true })} />
      )}

      <div className="mt-6 card p-5 sm:p-8">
        {(plan || c.planElegido) && <h2 className="mb-4 font-heading text-xl font-semibold text-primary-900">{plan ? `Detalle del plan ${plan.nombre}` : `Elegiste el plan ${c.planElegido}`}</h2>}
        <div className="mb-6 flex flex-wrap justify-between gap-4 border-b border-secondary-100 pb-4 text-sm">
          <div><p className="text-secondary-500">Total</p><p className="text-2xl font-semibold text-primary-900">{precioHonorarios(c, formatearMonto)}</p></div>
          <div><p className="text-secondary-500">Enviada</p><p>{formatearFecha(c.fechaEnvio)}</p></div>
          <div><p className="text-secondary-500">Válida hasta</p><p>{formatearFecha(c.fechaVencimiento)}</p></div>
        </div>
        <ResumenCotizacion cotizacion={c} />
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <a href={publico.pdfCotizacionUrl(codigo, t)} className="btn-secondary" target="_blank" rel="noreferrer">Descargar PDF</a>
        <BotonWhatsapp codigo={c.codigo} texto="Consultar por WhatsApp" />
        {c.puedeResponder && (
          <div className="flex gap-3 sm:ml-auto [&>*]:flex-1 sm:[&>*]:flex-none">
            <button type="button" className="btn-secondary" onClick={() => { setModal('rechazar'); setErrorModal(null); }}>Rechazar</button>
            <button type="button" className="btn-acento" onClick={() => { setModal('aprobar'); setErrorModal(null); }}>{plan ? `Aprobar plan ${plan.nombre}` : 'Aprobar cotización'}</button>
          </div>
        )}
      </div>

      {c.estado === 'rechazada' && <p className="mt-6 rounded-lg bg-secondary-100 px-4 py-3 text-sm text-secondary-700">Registramos que no seguirás con esta cotización. Gracias por avisarnos.</p>}
      {c.estado === 'vencida' && <p className="mt-6 rounded-lg bg-warning-50 px-4 py-3 text-sm text-warning-800">Esta cotización venció. Responde el correo y te enviamos una actualizada.</p>}
      {c.estado === 'anulada' && <p className="mt-6 rounded-lg bg-secondary-100 px-4 py-3 text-sm text-secondary-700">Esta cotización fue anulada por el estudio.</p>}

      <Modal
        abierto={!!modal}
        onCerrar={() => !enviando && setModal(null)}
        titulo={modal === 'rechazar' ? 'Rechazar cotización' : plan ? `Aprobar plan ${plan.nombre}` : 'Aprobar cotización'}
        pie={(
          <PieModal onCancelar={() => setModal(null)} deshabilitado={enviando}>
            <button type="submit" form="form-respuesta" className={modal === 'aprobar' ? 'btn-acento' : 'btn-danger'} disabled={enviando}>
              {enviando && <Spinner className="h-4 w-4" />}{modal === 'aprobar' ? 'Aprobar' : 'Rechazar'}
            </button>
          </PieModal>
        )}
      >
        <form id="form-respuesta" onSubmit={responder} className="space-y-4">
          {modal === 'aprobar' ? (
            <>
              <p className="text-sm text-secondary-600">Al aprobar aceptas los honorarios {plan ? `del plan ${plan.nombre} ` : ''}({precioHonorarios(c, formatearMonto)}), la forma de pago y las condiciones de esta cotización.{c.abono?.disponible ? ` Después podrás pagar el primer abono (${formatearMonto(c.abono.monto)}) con Webpay.` : ''} Guardamos tu nombre, la fecha y la IP como registro.</p>
              <Campo id="nombre-aprueba" etiqueta="Tu nombre completo">
                <input id="nombre-aprueba" className="input" autoComplete="name" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={120} data-autofocus />
              </Campo>
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" className="mt-1" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} />
                Leí y acepto la cotización {c.codigo}{plan ? `, plan ${plan.nombre}` : ''}.
              </label>
            </>
          ) : (
            <Campo id="motivo" etiqueta="¿Por qué no sigues? (nos ayuda a mejorar)">
              <textarea id="motivo" rows={4} className="input" value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={500} data-autofocus />
            </Campo>
          )}
          {errorModal && <p role="alert" className="text-sm text-error-600">{errorModal}</p>}
        </form>
      </Modal>
    </div>
  );
}
