import { Link } from 'react-router-dom';
import { useEstudioStore } from '../../stores/estudioStore';

// Invita a hacer el diagnóstico de despido. No aparece hasta que el estudio lo publica.
export default function InvitacionDiagnostico({ className }) {
  const publicado = useEstudioStore((s) => s.estudio.diagnosticos?.includes('despido'));
  if (!publicado) return null;
  return (
    <div className={className}>
      <div className="rounded-xl bg-primary-900 p-6 text-white sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-8">
        <div>
          <h2 className="font-heading text-2xl font-semibold">¿Te despidieron? Revisa tu caso en 2 minutos</h2>
          <p className="mt-2 text-primary-100">Hasta cuándo puedes demandar, qué documentos juntar y cuánto costaría. Gratis y sin registrarte.</p>
        </div>
        <Link to="/diagnostico/despido" className="btn-acento mt-5 whitespace-nowrap px-6 sm:mt-0">Revisar mi despido</Link>
      </div>
    </div>
  );
}
