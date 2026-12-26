import { Link } from 'react-router-dom';

const CALCULADORAS = [
  { a: '/calculadoras/finiquito', area: 'laboral', titulo: 'Calculadora de finiquito', texto: 'Años de servicio, mes de aviso y vacaciones según cómo terminó tu contrato.' },
  { a: '/calculadoras/pension-de-alimentos', area: 'familia', titulo: 'Calculadora de pensión de alimentos', texto: 'El mínimo legal, el máximo y un monto de referencia para tus hijos.' },
];

// Con `area` muestra solo las de esa área (o nada, si no tiene)
export default function TarjetasCalculadoras({ area, titulo = 'h3' }) {
  const Titulo = titulo;
  const lista = area ? CALCULADORAS.filter((c) => c.area === area) : CALCULADORAS;
  if (!lista.length) return null;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {lista.map((c) => (
        <Link key={c.a} to={c.a} className="card group p-6 transition-shadow hover:shadow-md">
          <Titulo className="font-heading text-xl font-semibold text-primary-900 group-hover:text-primary-700">{c.titulo}</Titulo>
          <p className="mt-2 text-sm text-secondary-600">{c.texto}</p>
          <p className="mt-4 text-sm font-medium text-acento-700">Calcular gratis →</p>
        </Link>
      ))}
    </div>
  );
}
