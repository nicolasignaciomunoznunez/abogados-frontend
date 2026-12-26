import { Link } from 'react-router-dom';
import BuscadorDudas from '../../components/sitio/BuscadorDudas';
import TarjetasCalculadoras from '../../components/calculadoras/TarjetasCalculadoras';
import { useEstudioStore } from '../../stores/estudioStore';

const PASOS = [
  { t: 'Cuéntanos tu caso', d: 'Completa un formulario breve, sin crear cuenta. Puedes adjuntar documentos.' },
  { t: 'Te respondemos rápido', d: 'Recibes un acuse al instante y un abogado del área te responde dentro del plazo prometido.' },
  { t: 'Recibe tu cotización', d: 'Con honorarios claros, forma de pago y lo que incluye. La apruebas en línea con un clic.' },
];

export default function Inicio() {
  const { estudio, areas } = useEstudioStore();
  return (
    <>
      <section className="bg-primary-900 text-white">
        <div className="contenedor py-16 sm:py-24">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-acento-300">{estudio.nombre}</p>
            <h1 className="mt-3 font-heading text-4xl font-semibold leading-tight sm:text-5xl">
              Asesoría legal clara, con respuesta en menos de {estudio.horasRespuesta} horas
            </h1>
            <p className="mt-4 text-lg text-primary-100">Resuelve tus dudas al tiro o pide una cotización de honorarios sin compromiso.</p>
          </div>
          <div className="mt-10 max-w-3xl">
            <h2 className="mb-3 font-heading text-xl">¿Tienes una duda?</h2>
            <BuscadorDudas oscuro />
          </div>
        </div>
      </section>

      <section className="contenedor py-16">
        <h2 className="font-heading text-3xl font-semibold text-primary-900">Áreas de práctica</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {areas.map((a) => (
            <Link key={a.id} to={`/areas/${a.slug}`} className="card group p-6 transition-shadow hover:shadow-md">
              <h3 className="font-heading text-xl font-semibold text-primary-900 group-hover:text-primary-700">{a.nombre}</h3>
              {a.descripcion && <p className="mt-2 text-sm text-secondary-600">{a.descripcion}</p>}
              <p className="mt-4 text-sm font-medium text-acento-700">Ver servicios y precios →</p>
            </Link>
          ))}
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

      <section className="contenedor py-16 text-center">
        <h2 className="font-heading text-3xl font-semibold text-primary-900">¿Listo para contarnos tu caso?</h2>
        <p className="mt-2 text-secondary-600">La primera evaluación y la cotización no tienen costo.</p>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/cotizar" className="btn-acento px-8">Cotiza tu caso</Link>
          {estudio.agendaDisponible && <Link to="/agendar" className="btn-secondary px-8">Agendar una reunión</Link>}
        </div>
      </section>
    </>
  );
}
