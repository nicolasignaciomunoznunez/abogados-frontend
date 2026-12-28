import { useEffect, useState } from 'react';
import Spinner from './Spinner';

// El backend gratis de Render tarda en despertar: avisarlo en vez de parecer colgado
export default function AvisoServidorLento() {
  const [lentas, setLentas] = useState(0);
  useEffect(() => {
    const escuchar = (e) => setLentas(e.detail);
    window.addEventListener('api:lenta', escuchar);
    return () => window.removeEventListener('api:lenta', escuchar);
  }, []);
  if (!lentas) return null;
  return (
    <div role="status" className="fixed bottom-20 left-1/2 z-[70] lg:bottom-4 -translate-x-1/2 flex items-center gap-2 rounded-full bg-primary-900 px-4 py-2 text-sm text-white shadow-lg">
      <Spinner /> Conectando con el servidor, puede tardar unos segundos...
    </div>
  );
}
