import { Link } from 'react-router-dom';
import BuscadorDudas from '../../components/sitio/BuscadorDudas';
import EjemploCotizacion from '../../components/sitio/EjemploCotizacion';
import EquipoInicio from '../../components/sitio/EquipoInicio';
import InvitacionDiagnostico from '../../components/sitio/InvitacionDiagnostico';
import Portada from '../../components/sitio/Portada';
import TarjetaArea from '../../components/sitio/TarjetaArea';
import TarjetasCalculadoras from '../../components/calculadoras/TarjetasCalculadoras';
import { fotoAncha } from '../../domain/imagenes';
import { useEstudioStore } from '../../stores/estudioStore';

// Las primeras según el orden del panel; el resto queda en /areas
const AREAS_DESTACADAS = 6;

export default function Inicio() {
  const { estudio, areas } = useEstudioStore();

  return (
    <>
      <Portada estudio={estudio} />

      <section className="bg-primary-900 text-white">
        <div className="contenedor py-12">
          <div className="max-w-3xl">
            <h2 className="mb-3 font-heading text-2xl">¿Tienes una duda?</h2>
            <BuscadorDudas oscuro />
          </div>
        </div>
      </section>

      <InvitacionDiagnostico className="contenedor pt-16" />

      <section className="contenedor py-16">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 className="font-heading text-3xl font-semibold text-primary-900">Áreas de práctica</h2>
          {areas.length > AREAS_DESTACADAS && <Link to="/areas" className="py-2 text-sm font-medium text-acento-700 hover:underline">Ver todas las áreas ({areas.length}) →</Link>}
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {areas.slice(0, AREAS_DESTACADAS).map((a) => <TarjetaArea key={a.id} area={a} titulo="h3" compacta />)}
        </div>
      </section>

      <EjemploCotizacion />

      <EquipoInicio />

      <section className="contenedor py-16 lg:py-20">
        <h2 className="font-heading text-3xl font-semibold text-primary-900">Calculadoras gratis</h2>
        <p className="mt-2 text-secondary-600">Sin registro y con los valores vigentes en Chile.</p>
        <div className="mt-8"><TarjetasCalculadoras /></div>
      </section>

      <section className="relative overflow-hidden bg-primary-900 text-center text-white">
        <img {...fotoAncha('cierre')} alt="" width="1600" height="900" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="contenedor relative py-20">
          <h2 className="font-heading text-3xl font-semibold">¿Listo para contarnos tu caso?</h2>
          <p className="mt-2 text-primary-100">La primera evaluación y la cotización no tienen costo.</p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/cotizar" className="btn-acento px-8">Cotiza tu caso</Link>
            {estudio.agendaDisponible && <Link to="/agendar" className="btn-secondary px-8">Agendar una reunión</Link>}
          </div>
        </div>
      </section>
    </>
  );
}
