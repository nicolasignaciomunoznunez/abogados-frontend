import { Link } from 'react-router-dom';
import Carrusel from './Carrusel';
import LineaDescuento from './LineaDescuento';
import { CONDICION_DESCUENTO, precioServicio, tieneOferta } from '../../domain/cotizaciones';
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

function Ficha({ titulo, precio, servicio, detalle, enlace, boton }) {
  return (
    <>
      <p className="font-medium text-secondary-700">{titulo}</p>
      <p className="mt-1 font-heading text-3xl font-semibold tracking-tight text-primary-900">{precio}</p>
      {servicio && <LineaDescuento servicio={servicio} />}
      <p className="mt-1 text-sm text-secondary-600">{detalle}</p>
      <Link to={enlace} className="mt-3 inline-block py-1 text-sm font-semibold text-acento-700 underline underline-offset-4 hover:text-acento-800">{boton}</Link>
      {servicio && tieneOferta(servicio) && <p className="mt-2 text-xs text-secondary-600">{CONDICION_DESCUENTO}</p>}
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
      contenido: <Ficha titulo={s.nombre} precio={precioServicio(s, formatearMonto)} servicio={s} detalle={s.duracionEstimada ? `Tiempo estimado: ${s.duracionEstimada}` : 'Precio de referencia'} enlace={`/cotizar?servicio=${s.id}`} boton="Cotizar este servicio" />,
    })),
  ];

  return (
    <Carrusel laminas={laminas} etiqueta="Servicios destacados">
      <h1 className="text-balance font-heading text-[2.5rem] font-semibold leading-[1.05] text-white sm:text-6xl">Conoce el precio antes de empezar</h1>
      <p className="mt-5 max-w-md text-pretty text-lg text-primary-50">Cuéntanos tu caso y recibe una cotización con lo que incluye, cuánto cuesta y cómo se paga. La apruebas en línea, sin crear cuenta.</p>
      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
        <Link to="/cotizar" className="btn-acento px-8 lg:min-h-[48px] lg:text-base">Cotiza tu caso</Link>
        <a href="#tu-cotizacion" className="py-2 text-sm font-semibold text-white underline underline-offset-4 hover:text-primary-100 focus-visible:outline-white">Ver un ejemplo</a>
      </div>
    </Carrusel>
  );
}
