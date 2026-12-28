import { Link, useParams } from 'react-router-dom';
import { publico } from '../../services/estudio';
import { fotoArea } from '../../domain/imagenes';
import { useCarga } from '../../hooks/useCarga';
import { useEstudioStore } from '../../stores/estudioStore';
import { Cargando, ErrorCarga, EstadoVacio } from '../../components/ui/Basicos';
import { CONDICION_DESCUENTO, tieneOferta } from '../../domain/cotizaciones';
import TarjetaServicio from '../../components/sitio/TarjetaServicio';
import InvitacionDiagnostico from '../../components/sitio/InvitacionDiagnostico';
import ListaFaq from '../../components/sitio/ListaFaq';
import TarjetasCalculadoras from '../../components/calculadoras/TarjetasCalculadoras';
import BuscadorDudas from '../../components/sitio/BuscadorDudas';

export default function DetalleArea() {
  const { slug } = useParams();
  const area = useEstudioStore((s) => s.areas.find((a) => a.slug === slug));
  const { datos, cargando, error, recargar } = useCarga(
    () => Promise.all([publico.servicios(slug), publico.faq(slug)]).then(([s, f]) => ({ servicios: s.servicios, faqs: f.faqs })),
    [slug]
  );

  return (
    <div className="contenedor py-12">
      <Link to="/areas" className="text-sm text-secondary-500 hover:text-primary-700">← Todas las áreas</Link>
      <div className="mt-4 overflow-hidden rounded-xl border border-secondary-200 bg-primary-900 md:grid md:grid-cols-2">
        <div className="self-center p-6 text-white sm:p-10">
          <h1 className="font-heading text-4xl font-semibold">{area?.nombre || 'Área'}</h1>
          {area?.descripcion && <p className="mt-3 text-primary-100">{area.descripcion}</p>}
          <Link to={`/cotizar?area=${slug}`} className="btn-acento mt-6">Cotiza tu caso</Link>
        </div>
        <img src={fotoArea(slug)} alt="" width="800" height="450" className="h-48 w-full object-cover md:h-full md:max-h-80" />
      </div>

      {slug === 'laboral' && <InvitacionDiagnostico className="mt-6" />}
      <div className="mt-6 empty:hidden"><TarjetasCalculadoras area={slug} /></div>

      {cargando ? <Cargando /> : error ? <ErrorCarga mensaje={error} onReintentar={recargar} /> : (
        <>
          <h2 className="mt-10 font-heading text-2xl font-semibold text-primary-900">Servicios</h2>
          <p className="text-sm text-secondary-500">Precios de referencia. La cotización final depende de tu caso. Los tiempos son estimados: dependen del tribunal o servicio público y de cada caso.{datos.servicios.some(tieneOferta) && ` ${CONDICION_DESCUENTO}`}</p>
          {datos.servicios.length ? (
            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {datos.servicios.map((s) => <TarjetaServicio key={s.id} servicio={s} />)}
            </div>
          ) : (
            <div className="mt-6"><EstadoVacio titulo="Aún no publicamos servicios en esta área" accion={<Link to={`/cotizar?area=${slug}`} className="btn-primary">Consultar mi caso</Link>} /></div>
          )}

          <h2 className="mt-12 font-heading text-2xl font-semibold text-primary-900">Preguntas frecuentes</h2>
          <div className="mt-4 max-w-3xl"><BuscadorDudas area={slug} /></div>
          <div className="mt-6 max-w-3xl"><ListaFaq faqs={datos.faqs} /></div>
        </>
      )}
    </div>
  );
}
