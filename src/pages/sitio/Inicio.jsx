import { Link } from 'react-router-dom';
import BuscadorDudas from '../../components/sitio/BuscadorDudas';
import InvitacionDiagnostico from '../../components/sitio/InvitacionDiagnostico';
import ProblemasFrecuentes from '../../components/sitio/ProblemasFrecuentes';
import TarjetaArea from '../../components/sitio/TarjetaArea';
import TarjetasCalculadoras from '../../components/calculadoras/TarjetasCalculadoras';
import { fotoAncha } from '../../domain/imagenes';
import { useEstudioStore } from '../../stores/estudioStore';

const PASOS = [
  { t: 'Cuéntanos tu caso', d: 'Completa un formulario breve, sin crear cuenta. Puedes adjuntar documentos.' },
  { t: 'Te respondemos rápido', d: 'Recibes un acuse al instante y un abogado del área te responde dentro del plazo prometido.' },
  { t: 'Recibe tu cotización', d: 'Con honorarios claros, forma de pago y lo que incluye. La apruebas en línea con un clic.' },
];

// Las primeras según el orden del panel; el resto queda en /areas
const AREAS_DESTACADAS = 6;

export default function Inicio() {
  const { estudio, areas } = useEstudioStore();

  return (
    <>
      {/* La foto cubre la portada; en el computador las tarjetas de problemas sobresalen por abajo */}
      <section className="relative bg-primary-900 text-white lg:mb-28">
        <img {...fotoAncha('estudio')} alt="" width="1600" height="900" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-primary-950/75 lg:bg-transparent lg:bg-gradient-to-r lg:from-primary-950/95 lg:via-primary-950/75 lg:to-primary-950/20" />
        <div className="contenedor relative pb-10 pt-10 sm:pt-16 lg:flow-root lg:pb-0 lg:pt-20">
          <div className="max-w-2xl">
            <h1 className="font-heading text-[2rem] font-semibold leading-tight sm:text-5xl">Cuéntanos qué te pasó y te decimos cómo seguir</h1>
            <p className="mt-3 text-primary-100 sm:mt-4 sm:text-lg">Un abogado te responde en menos de {estudio.horasRespuesta} horas hábiles, con honorarios claros y sin compromiso.</p>
            <p className="mb-2 mt-6 text-sm font-semibold">¿Tienes una duda? Búscala aquí</p>
            <BuscadorDudas oscuro />
          </div>
          <div className="mt-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 lg:mt-14">
            <h2 className="font-heading text-xl font-semibold sm:text-2xl">¿Cuál es tu problema?</h2>
            <Link to="/cotizar" className="py-2 text-sm font-medium text-white underline underline-offset-4 hover:text-acento-300">Es otro problema</Link>
          </div>
          <div className="mt-3 lg:-mb-20"><ProblemasFrecuentes /></div>
        </div>
      </section>

      <InvitacionDiagnostico className="contenedor pt-12" />

      <section className="contenedor py-16">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 className="font-heading text-3xl font-semibold text-primary-900">Áreas de práctica</h2>
          {areas.length > AREAS_DESTACADAS && <Link to="/areas" className="py-2 text-sm font-medium text-acento-700 hover:underline">Ver todas las áreas ({areas.length}) →</Link>}
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {areas.slice(0, AREAS_DESTACADAS).map((a) => <TarjetaArea key={a.id} area={a} titulo="h3" compacta />)}
        </div>
      </section>

      <section className="contenedor pb-16">
        <h2 className="font-heading text-3xl font-semibold text-primary-900">Calculadoras gratis</h2>
        <p className="mt-2 text-secondary-600">Sin registro y con los valores vigentes en Chile.</p>
        <div className="mt-8"><TarjetasCalculadoras /></div>
      </section>

      <section className="bg-secondary-50">
        <div className="contenedor py-16">
          <h2 className="font-heading text-3xl font-semibold text-primary-900">Cómo funciona</h2>
          <ol className="mt-8 grid gap-6 sm:grid-cols-3">
            {PASOS.map((p, i) => (
              <li key={p.t} className="card p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-acento-100 font-semibold text-acento-800">{i + 1}</span>
                <h3 className="mt-4 font-semibold text-secondary-900">{p.t}</h3>
                <p className="mt-1 text-sm text-secondary-600">{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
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
