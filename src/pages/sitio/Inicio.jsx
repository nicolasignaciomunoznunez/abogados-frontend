import { Link } from 'react-router-dom';
import BuscadorDudas from '../../components/sitio/BuscadorDudas';
import Carrusel from '../../components/sitio/Carrusel';
import InvitacionDiagnostico from '../../components/sitio/InvitacionDiagnostico';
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

function Lamina({ titulo, texto, enlace, boton, principal = false }) {
  const Titulo = principal ? 'h1' : 'h2';
  return (
    <div className="max-w-xl">
      <Titulo className="text-balance font-heading text-[2.125rem] font-semibold leading-[1.1] sm:text-5xl lg:text-[3.25rem]">{titulo}</Titulo>
      <p className="mt-4 max-w-md text-pretty text-lg text-primary-100">{texto}</p>
      <Link to={enlace} className="btn-acento mt-6 px-8">{boton}</Link>
    </div>
  );
}

export default function Inicio() {
  const { estudio, areas } = useEstudioStore();
  // Una lámina de un área se quita si esa área se desactivó en el panel
  const laminas = [
    {
      id: 'estudio', foto: 'estudio', pestana: 'El estudio', alto: '12%',
      contenido: <Lamina principal titulo={`Asesoría legal clara, con respuesta en menos de ${estudio.horasRespuesta} horas`} texto="Resuelve tus dudas al tiro o pide una cotización de honorarios sin compromiso." enlace="/cotizar" boton="Cotiza tu caso" />,
    },
    {
      id: 'laboral', foto: 'laboral', area: 'laboral', pestana: 'Laboral', zoom: '128%', alto: '25%',
      contenido: <Lamina titulo="¿Te despidieron? Calcula tu finiquito gratis" texto="Años de servicio, mes de aviso y vacaciones pendientes, con los valores vigentes en Chile." enlace="/calculadoras/finiquito" boton="Calcular mi finiquito" />,
    },
    {
      id: 'familia', foto: 'familia', area: 'familia', pestana: 'Familia', zoom: '122%', alto: '65%',
      contenido: <Lamina titulo="Te acompañamos en los temas que más importan" texto="Divorcios, pensión de alimentos, cuidado personal y visitas." enlace="/areas/familia" boton="Ver servicios de familia" />,
    },
    {
      id: 'inmobiliario', foto: 'inmobiliario', area: 'inmobiliario', pestana: 'Inmobiliario', alto: '35%',
      contenido: <Lamina titulo="Compra, vende o arrienda con respaldo legal" texto="Compraventas, estudio de títulos, arriendos y regularización de propiedades." enlace="/areas/inmobiliario" boton="Ver servicios inmobiliarios" />,
    },
  ].filter((l) => !l.area || !areas.length || areas.some((a) => a.slug === l.area));

  return (
    <>
      <Carrusel laminas={laminas} etiqueta="Destacados del estudio" />

      <section className="bg-primary-900 text-white">
        <div className="contenedor pb-12 pt-4">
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
