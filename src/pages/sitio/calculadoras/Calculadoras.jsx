import TarjetasCalculadoras from '../../../components/calculadoras/TarjetasCalculadoras';
import { useSeo } from '../../../hooks/useSeo';

export default function Calculadoras() {
  useSeo('/calculadoras');
  return (
    <div className="contenedor py-12">
      <h1 className="font-heading text-4xl font-semibold text-primary-900">Calculadoras legales gratis</h1>
      <p className="mt-2 text-secondary-600">Haz el cálculo sin registrarte, con los valores vigentes en Chile. Si quieres, un abogado revisa el resultado.</p>
      <div className="mt-8"><TarjetasCalculadoras titulo="h2" /></div>
    </div>
  );
}
