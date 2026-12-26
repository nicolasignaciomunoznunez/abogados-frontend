import { useParams, useSearchParams } from 'react-router-dom';
import { publico } from '../../services/estudio';
import { useCarga } from '../../hooks/useCarga';
import { descargarArchivo } from '../../utils/descargas';
import { Cargando, ErrorCarga } from '../../components/ui/Basicos';
import PortalCaso from '../../components/PortalCaso';

// Portal del caso por el link del correo, sin cuenta
export default function CasoCliente() {
  const { codigo } = useParams();
  const [params] = useSearchParams();
  const t = params.get('t') || '';
  const { datos, cargando, error, recargar } = useCarga(() => publico.caso(codigo, t), [codigo, t]);

  if (cargando) return <Cargando />;
  if (error) return <div className="contenedor max-w-2xl py-16"><ErrorCarga mensaje={error} onReintentar={recargar} /></div>;
  return (
    <div className="contenedor py-12">
      <PortalCaso datos={datos} onDescargar={(d) => descargarArchivo(publico.documentoCasoUrl(codigo, d.id), d.nombreOriginal, { t })} />
    </div>
  );
}
