import { Link } from 'react-router-dom';
import Carrusel from './Carrusel';
import { precioServicio } from '../../domain/cotizaciones';
import { useCarga } from '../../hooks/useCarga';
import { publico } from '../../services/estudio';
import { formatearMonto } from '../../utils/formato';

// Un servicio por foto. Si se quita del catálogo o cambia de nombre, se usa el primero de su área
// que tenga precio; si no queda ninguno, esa foto no aparece.
const DESTACADOS = [
  { area: 'familia', servicio: 'Divorcio de común acuerdo' },
  { area: 'laboral', servicio: 'Revisión de finiquito' },
  { area: 'inmobiliario', servicio: 'Promesa y compraventa de propiedad' },
];

const elegirServicio = (servicios, { area, servicio }) => {
  const delArea = servicios.filter((s) => s.areaSlug === area);
  return delArea.find((s) => s.nombre === servicio) || delArea.find((s) => s.precioBase !== null && s.precioBase !== undefined);
};

function Ficha({ titulo, precio, detalle, enlace, boton }) {
  return (
    <>
      <p className="font-medium text-secondary-700">{titulo}</p>
      <p className="mt-1 font-heading text-3xl font-semibold tracking-tight text-primary-900">{precio}</p>
      <p className="mt-1 text-sm text-secondary-600">{detalle}</p>
      <Link to={enlace} className="mt-3 inline-block py-1 text-sm font-semibold text-acento-700 underline underline-offset-4 hover:text-acento-800">{boton}</Link>
    </>
  );
}

export default function Portada({ estudio }) {
  const { datos } = useCarga(() => publico.servicios());
  const servicios = DESTACADOS.map((d) => ({ area: d.area, s: elegirServicio(datos?.servicios || [], d) })).filter((x) => x.s);
  const laminas = [
    {
      id: 'estudio', foto: 'estudio',
      contenido: <Ficha titulo="Primera evaluación de tu caso" precio="Sin costo" detalle={`Te responde un abogado en menos de ${estudio.horasRespuesta} horas hábiles`} enlace="/cotizar" boton="Contar mi caso" />,
    },
    ...servicios.map(({ area, s }) => ({
      id: area, foto: area,
      contenido: <Ficha titulo={s.nombre} precio={precioServicio(s, formatearMonto)} detalle={s.duracionEstimada ? `Tiempo estimado: ${s.duracionEstimada}` : 'Precio de referencia'} enlace={`/cotizar?servicio=${s.id}`} boton="Cotizar este servicio" />,
    })),
  ];

  return (
    <section className="overflow-hidden bg-white pb-10 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-center lg:gap-20 lg:py-12 lg:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]">
      <div className="px-4 pb-8 pt-10 sm:px-6 lg:p-0">
        <h1 className="text-balance font-heading text-[2.5rem] font-semibold leading-[1.05] text-primary-900 sm:text-6xl lg:text-[3.5rem]">Conoce el precio antes de empezar</h1>
        <p className="mt-5 max-w-md text-pretty text-lg text-secondary-600">Cuéntanos tu caso y recibe una cotización con lo que incluye, cuánto cuesta y cómo se paga. La apruebas en línea, sin crear cuenta.</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link to="/cotizar" className="btn-acento px-8 lg:min-h-[48px] lg:text-base">Cotiza tu caso</Link>
          <a href="#tu-cotizacion" className="py-2 text-sm font-semibold text-primary-800 underline underline-offset-4 hover:text-primary-600">Ver un ejemplo</a>
        </div>
      </div>
      <Carrusel laminas={laminas} etiqueta="Servicios destacados" />
    </section>
  );
}
