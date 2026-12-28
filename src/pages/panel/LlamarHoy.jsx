import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { clsx } from 'clsx';
import { useEstudioStore } from '../../stores/estudioStore';
import { useSeguimientoStore } from '../../stores/seguimientoStore';
import { RESULTADOS_CONTACTO, motivoSeguimiento, vencimiento } from '../../domain/seguimiento';
import { enlaceWhatsappCliente } from '../../domain/whatsapp';
import { formatearFecha, formatearMonto } from '../../utils/formato';
import { Cargando, ErrorCarga, EstadoVacio } from '../../components/ui/Basicos';
import EncabezadoPagina from '../../components/ui/EncabezadoPagina';
import ModalContacto from '../../components/panel/ModalContacto';

// Llamar hoy: clientes con una cotización sin respuesta, la que vence antes primero
export default function LlamarHoy() {
  const { lista, dias, error, cargar } = useSeguimientoStore();
  const nombreEstudio = useEstudioStore((s) => s.estudio.nombre);
  const [contacto, setContacto] = useState(null);

  useEffect(() => { cargar(); }, [cargar]);

  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo="Llamar hoy"
        descripcion={`Cotizaciones con ${dias} ${dias === 1 ? 'día' : 'días'} sin respuesta, por vencer o con un contacto agendado para hoy`} />
      {error && !lista ? <ErrorCarga mensaje="No se pudo cargar la lista" onReintentar={cargar} /> : !lista ? <Cargando /> : !lista.length ? (
        <EstadoVacio titulo="Nadie por llamar hoy" descripcion="Cuando un cliente no responda su cotización, aparecerá aquí." />
      ) : (
        <ul className="space-y-3">
          {lista.map((c) => {
            const whatsapp = enlaceWhatsappCliente({ telefono: c.telefono, nombre: c.nombreCliente, codigo: c.codigo }, nombreEstudio);
            return (
              <li key={c.id} className="card flex flex-col gap-4 p-4 lg:flex-row lg:items-center">
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-medium text-secondary-900">
                    {c.nombreCliente} <Link to={`/panel/cotizaciones/${c.id}`} className="font-normal text-primary-700 hover:underline">{c.codigo}</Link>
                  </p>
                  <p className="text-sm text-secondary-600">
                    {c.titulo} · {formatearMonto(c.total, c.moneda)}{c.porcentajeLitis ? ` + ${c.porcentajeLitis}% cuota litis` : ''} · {c.abogadoNombre}
                  </p>
                  <p className="text-sm text-secondary-800">
                    {motivoSeguimiento(c)}. <span className={clsx(c.diasRestantes <= 3 && 'font-semibold text-error-700')}>{vencimiento(c)}.</span>
                  </p>
                  {c.ultimoContactoAt && (
                    <p className="text-xs text-secondary-500">Último contacto {formatearFecha(c.ultimoContactoAt)}: {RESULTADOS_CONTACTO[c.ultimoResultado]}{c.ultimaNota && `. ${c.ultimaNota}`}</p>
                  )}
                  {c.ultimoAvisoAt && <p className="text-xs text-secondary-500">Correo automático enviado el {formatearFecha(c.ultimoAvisoAt)}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {c.telefono && <a href={`tel:${c.telefono.replace(/[^\d+]/g, '')}`} className="btn-primary">Llamar</a>}
                  {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-whatsapp">WhatsApp</a>}
                  {!c.telefono && <a href={`mailto:${c.emailCliente}`} className="btn-secondary">Escribir correo</a>}
                  <button type="button" className="btn-secondary" onClick={() => setContacto(c)}>Anotar contacto</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {contacto && <ModalContacto key={contacto.id} cotizacion={contacto} onCerrar={() => setContacto(null)} onGuardado={() => { setContacto(null); cargar(); }} />}
    </div>
  );
}
