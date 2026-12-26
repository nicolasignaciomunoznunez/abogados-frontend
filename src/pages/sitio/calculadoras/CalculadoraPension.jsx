import { useMemo, useState } from 'react';
import { clsx } from 'clsx';
import Campo from '../../../components/ui/Campo';
import CampoMonto from '../../../components/calculadoras/CampoMonto';
import PaginaCalculadora, { Avisos, BotonCotizar } from '../../../components/calculadoras/PaginaCalculadora';
import { useIndicadores } from '../../../hooks/useIndicadores';
import { calcularPension, resumenPension } from '../../../domain/calculadoras';
import { formatearFecha, formatearMonto } from '../../../utils/formato';

const PREGUNTAS = [
  { pregunta: '¿Hasta qué edad se paga la pensión de alimentos?', respuesta: 'Hasta los 21 años, o hasta los 28 si estudia una profesión u oficio. No tiene límite de edad si una discapacidad le impide mantenerse por sí mismo.' },
  { pregunta: '¿Y si quien debe pagar no tiene trabajo?', respuesta: 'La ley presume que tiene medios para pagar al menos el mínimo por sus hijos menores de edad. Si demuestra que no los tiene, el juez puede rebajarlo. Si el pago no alcanza, también se puede demandar a los abuelos.' },
  { pregunta: '¿Se puede fijar más del 50% de los ingresos?', respuesta: 'La regla general es que no. El juez puede superar ese límite solo con razones fundadas, considerando el interés superior del niño, niña o adolescente.' },
  { pregunta: '¿Cómo se pide la pensión?', respuesta: 'Primero se pasa por una mediación familiar. Si no hay acuerdo, se demanda en el Tribunal de Familia.' },
  { pregunta: '¿La pensión se reajusta?', respuesta: 'Sí. El tribunal la fija en UTM, que se reajusta con la inflación.' },
];

const FUENTES = [
  { nombre: 'Biblioteca del Congreso, pensión alimenticia', url: 'https://www.bcn.cl/portal/leyfacil/recurso/pension-alimenticia-para-menores' },
  { nombre: 'Ley 14.908', url: 'https://www.bcn.cl/leychile/navegar?idNorma=172986' },
  { nombre: 'Dirección del Trabajo, ingreso mínimo', url: 'https://www.dt.gob.cl/portal/1628/w3-article-60141.html' },
];

export default function CalculadoraPension() {
  const indicadores = useIndicadores();
  const [datos, setDatos] = useState({ hijos: '1', edad: 'general', ingresos: '', otrosHijos: '', gastos: '', ingresosCuidador: '' });
  const poner = (campo) => (valor) => setDatos((d) => ({ ...d, [campo]: valor }));

  const r = useMemo(() => calcularPension(datos, indicadores), [datos, indicadores]);
  const errores = r?.error ? { [r.error.campo]: r.error.mensaje } : {};
  const listo = r && !r.error;
  const { ingresoMinimo } = indicadores;

  const entero = (id, etiqueta, extra) => (
    <Campo id={id} etiqueta={etiqueta} error={errores[id]} {...extra}>
      <input id={id} type="text" inputMode="numeric" autoComplete="off" className={clsx('input', errores[id] && 'input-error')} value={datos[id]}
        onChange={(e) => poner(id)(e.target.value.replace(/\D/g, '').slice(0, 2))} />
    </Campo>
  );
  const fila = (etiqueta, detalle, monto) => (
    <div className="flex items-start justify-between gap-4 py-3 text-sm">
      <dt><span className="font-medium text-secondary-900">{etiqueta}</span><span className="block text-secondary-500">{detalle}</span></dt>
      <dd className="whitespace-nowrap font-semibold tabular-nums text-secondary-900">{formatearMonto(monto)}</dd>
    </div>
  );

  return (
    <PaginaCalculadora
      ruta="/calculadoras/pension-de-alimentos"
      titulo="Calculadora de pensión de alimentos"
      bajada="Calcula el mínimo legal, el máximo y un monto de referencia según los ingresos y los gastos de tus hijos."
      preguntas={PREGUNTAS}
      fuentes={FUENTES}
      formulario={(
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {entero('hijos', '¿Para cuántos hijos es la pensión?')}
            {entero('otrosHijos', 'Otros hijos de quien debe pagar', { opcional: true, ayuda: 'Que también dependen de esa persona' })}
          </div>
          <Campo id="edad" etiqueta="Edad de quien debe pagar" ayuda="El ingreso mínimo que se usa depende de su edad.">
            <select id="edad" className="input" value={datos.edad} onChange={(e) => poner('edad')(e.target.value)}>
              <option value="general">Entre 18 y 65 años</option>
              <option value="reducido">Menos de 18 o más de 65 años</option>
            </select>
          </Campo>
          <CampoMonto id="ingresos" etiqueta="Ingresos mensuales de quien debe pagar" opcional ayuda="Suma sueldo, honorarios, arriendos y otros. Si no los sabes, igual ves el mínimo legal." valor={datos.ingresos} onCambiar={poner('ingresos')} />
          <CampoMonto id="gastos" etiqueta="Gastos mensuales de los hijos" opcional ayuda="Comida, vivienda, colegio, salud, ropa, transporte y recreación, sumando a todos los hijos." valor={datos.gastos} onCambiar={poner('gastos')} />
          <CampoMonto id="ingresosCuidador" etiqueta="Ingresos mensuales de quien vive con ellos" opcional valor={datos.ingresosCuidador} onCambiar={poner('ingresosCuidador')} />
        </>
      )}
      resultado={listo ? (
        <>
          <p className="text-sm font-medium text-secondary-600">{r.referencia !== null ? 'Monto mensual de referencia' : 'Mínimo legal mensual'}</p>
          <p className="font-heading text-4xl font-semibold text-primary-900">{formatearMonto(r.referencia ?? r.minimo)}</p>
          {r.referencia === null && <p className="mt-1 text-sm text-secondary-500">Agrega los ingresos y los gastos para ver un monto de referencia.</p>}
          <dl className="mt-5 divide-y divide-secondary-200 border-y border-secondary-200">
            {fila('Mínimo legal', `${r.porcentajeMinimo}% del ingreso mínimo (${String(r.minimoUtm).replace('.', ',')} UTM)`, r.minimo)}
            {r.maximo !== null && fila('Máximo habitual', Number(datos.otrosHijos)
              ? `La parte de estos hijos en el 50% de sus ingresos (${formatearMonto(r.maximoTotal)})` : '50% de sus ingresos', r.maximo)}
          </dl>
          <Avisos avisos={r.avisos} />
          <p className="mt-4 text-sm text-secondary-600">El monto final lo acuerdan los padres o lo fija el juez, que también considera quién cuida a los hijos en el día a día.</p>
          <BotonCotizar area="familia" origen="calculadora-pension" descripcion={resumenPension(datos, r)} />
        </>
      ) : (
        <>
          <h2 className="font-heading text-xl font-semibold text-primary-900">Tu resultado aparece aquí</h2>
          <p className="mt-2 text-sm text-secondary-600">Indica para cuántos hijos es la pensión.</p>
        </>
      )}
    >
      <h2 className="font-heading text-2xl font-semibold text-primary-900">Cómo se calcula la pensión de alimentos</h2>
      <p><strong>Mínimo legal.</strong> Para hijos menores de edad es el 40% del ingreso mínimo si es uno, y el 30% por cada uno si son dos o más. Usamos el ingreso mínimo vigente desde el {formatearFecha(ingresoMinimo.desde)}: {formatearMonto(ingresoMinimo.general)}, o {formatearMonto(ingresoMinimo.reducido)} si quien paga tiene menos de 18 o más de 65 años.</p>
      <p><strong>Máximo.</strong> Como regla general, la pensión no puede superar el 50% de los ingresos de quien paga. Ese límite se reparte entre todos los hijos que debe mantener.</p>
      <p><strong>Monto de referencia.</strong> Repartimos los gastos de los hijos según lo que gana cada uno, sin bajar del mínimo ni pasar del máximo. No es una fórmula de la ley: sirve para partir una conversación o preparar la demanda.</p>
    </PaginaCalculadora>
  );
}
