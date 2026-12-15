import { useState } from 'react';
import { publico } from '../../services/estudio';
import { useCarga } from '../../hooks/useCarga';
import { useEstudioStore } from '../../stores/estudioStore';
import { Cargando, ErrorCarga, Pestanas } from '../../components/ui/Basicos';
import BuscadorDudas from '../../components/sitio/BuscadorDudas';
import ListaFaq from '../../components/sitio/ListaFaq';

export default function Dudas() {
  const areas = useEstudioStore((s) => s.areas);
  const [area, setArea] = useState('');
  const { datos, cargando, error, recargar } = useCarga(() => publico.faq(area || undefined), [area]);

  return (
    <div className="contenedor py-12">
      <h1 className="font-heading text-4xl font-semibold text-primary-900">Preguntas frecuentes</h1>
      <div className="mt-6 max-w-3xl"><BuscadorDudas /></div>
      <div className="mt-10">
        <Pestanas
          etiqueta="Filtrar por área"
          valor={area}
          onCambiar={setArea}
          opciones={[{ valor: '', etiqueta: 'Todas' }, ...areas.map((a) => ({ valor: a.slug, etiqueta: a.nombre }))]}
        />
      </div>
      <div className="mt-6 max-w-3xl">
        {cargando ? <Cargando /> : error ? <ErrorCarga mensaje={error} onReintentar={recargar} /> : <ListaFaq faqs={datos.faqs} />}
      </div>
    </div>
  );
}
