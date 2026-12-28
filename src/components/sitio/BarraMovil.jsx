import { Link } from 'react-router-dom';
import BotonWhatsapp from './BotonWhatsapp';

// Celular y tablet: "Cotizar" y WhatsApp siempre a mano. En el computador están en el menú y el botón flotante.
export default function BarraMovil() {
  return (
    <nav aria-label="Contacto rápido" className="fixed inset-x-0 bottom-0 z-30 flex gap-3 border-t border-secondary-200 bg-white px-4 py-2.5 shadow-[0_-4px_12px_rgb(17_27_43/0.08)] lg:hidden">
      <Link to="/cotizar" className="btn-acento flex-1">Cotizar</Link>
      <BotonWhatsapp texto="WhatsApp" className="flex-1" />
    </nav>
  );
}
