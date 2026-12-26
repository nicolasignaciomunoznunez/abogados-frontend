import { Link, useParams } from 'react-router-dom';
import { casos } from '../../services/estudio';
import { useCarga } from '../../hooks/useCarga';
import { descargarArchivo } from '../../utils/descargas';
import { Cargando, ErrorCarga } from '../../components/ui/Basicos';
import PortalCaso from '../../components/PortalCaso';

// Portal del caso para el cliente con cuenta
export default function MiCaso() {
  const { id } = useParams();
  const { datos, cargando, error, recargar } = useCarga(() => casos.obtener(id), [id]);

  if (cargando) return <Cargando />;
  return (
    <div className="contenedor py-12">
      <Link to="/mi-cuenta" className="mb-4 inline-block text-sm text-secondary-500 hover:text-primary-700">← Mi cuenta</Link>
      {error ? <ErrorCarga mensaje={error} onReintentar={recargar} />
        : <PortalCaso datos={datos} onDescargar={(d) => descargarArchivo(casos.documentoUrl(id, d.id), d.nombreOriginal)} />}
    </div>
  );
}
