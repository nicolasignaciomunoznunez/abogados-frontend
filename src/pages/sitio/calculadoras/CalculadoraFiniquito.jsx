import { useMemo, useState } from 'react';
import { clsx } from 'clsx';
import Campo from '../../../components/ui/Campo';
import CampoMonto from '../../../components/calculadoras/CampoMonto';
import InvitacionDiagnostico from '../../../components/sitio/InvitacionDiagnostico';
import PaginaCalculadora, { Avisos, BotonCotizar } from '../../../components/calculadoras/PaginaCalculadora';
import { useIndicadores } from '../../../hooks/useIndicadores';
import { CAUSALES, calcularFiniquito, resumenFiniquito } from '../../../domain/calculadoras';
import { formatearFecha, formatearMonto } from '../../../utils/formato';

const PREGUNTAS = [
  { pregunta: '¿En qué plazo me tienen que pagar el finiquito?', respuesta: 'El empleador debe poner el finiquito y el pago a tu disposición dentro de 10 días hábiles desde que terminó el contrato.' },
  { pregunta: '¿Me corresponde indemnización si renuncio?', respuesta: 'No hay indemnización por años de servicio ni por aviso previo, salvo que la hayas pactado. Sí te deben pagar las vacaciones pendientes y proporcionales, y los días trabajados.' },
  { pregunta: '¿Qué hago si no estoy de acuerdo con el finiquito?', respuesta: 'Puedes firmarlo con reserva de derechos: escribes a mano que te reservas el derecho a demandar. Recibes el pago y puedes reclamar la diferencia. El plazo para demandar por despido injustificado es de 60 días hábiles desde que dejaste de trabajar. Si antes reclamas en la Inspección del Trabajo, ese plazo se suspende, con un máximo de 90 días hábiles en total.' },
  { pregunta: '¿Me pueden descontar el seguro de cesantía?', respuesta: 'Si te despiden por necesidades de la empresa, o si termina la obra o faena, el empleador puede descontar lo que aportó a tu cuenta individual de cesantía, más su rentabilidad. Pide el certificado de la AFC para revisar que el monto sea correcto.' },
  { pregunta: '¿Sirve para trabajadores de casa particular?', respuesta: 'Solo en parte. Las vacaciones se calculan igual, pero la indemnización por años de servicio funciona con un fondo propio que el empleador paga mes a mes.' },
];

const FUENTES = [
  { nombre: 'Dirección del Trabajo, tope de 90 UF', url: 'https://dt.gob.cl/portal/1628/w3-article-60604.html' },
  { nombre: 'Dirección del Trabajo, feriado proporcional', url: 'https://www.dt.gob.cl/portal/1628/w3-article-60200.html' },
  { nombre: 'Código del Trabajo, artículo 168', url: 'https://www.suseso.gob.cl/612/w3-propertyvalue-69859.html' },
  { nombre: 'SII, valor de la UF', url: 'https://www.sii.cl/valores_y_fechas/uf/uf2026.htm' },
];

export default function CalculadoraFiniquito() {
  const indicadores = useIndicadores();
  const [datos, setDatos] = useState({
    causal: 'necesidades', inicio: '', termino: '', remuneracion: '', asignaciones: '',
    avisoPrevio: false, feriadoPendiente: '', diasSinPagar: '', aporteAfc: '',
  });
  const poner = (campo) => (valor) => setDatos((d) => ({ ...d, [campo]: valor }));
  const cambiar = (campo) => (e) => poner(campo)(e.target.value);

  const r = useMemo(() => calcularFiniquito(datos, indicadores), [datos, indicadores]);
  const errores = r?.error ? { [r.error.campo]: r.error.mensaje } : {};
  const listo = r && !r.error;

  const numero = (id, etiqueta, ayuda, max) => (
    <Campo id={id} etiqueta={etiqueta} opcional ayuda={ayuda} error={errores[id]}>
      <input id={id} type="number" inputMode="decimal" min={0} max={max} step="0.5" className={clsx('input', errores[id] && 'input-error')} value={datos[id]} onChange={cambiar(id)} />
    </Campo>
  );

  return (
    <PaginaCalculadora
      ruta="/calculadoras/finiquito"
      titulo="Calculadora de finiquito"
      bajada="Calcula cuánto te deben pagar al terminar tu contrato: indemnizaciones, vacaciones y días pendientes."
      preguntas={PREGUNTAS}
      fuentes={FUENTES}
      formulario={(
        <>
          <Campo id="causal" etiqueta="¿Cómo terminó tu contrato?">
            <select id="causal" className="input" value={datos.causal} onChange={cambiar('causal')}>
              {Object.entries(CAUSALES).map(([v, c]) => <option key={v} value={v}>{c.etiqueta}</option>)}
            </select>
          </Campo>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo id="inicio" etiqueta="Inicio del contrato">
              <input id="inicio" type="date" className="input" value={datos.inicio} onChange={cambiar('inicio')} />
            </Campo>
            <Campo id="termino" etiqueta="Último día de trabajo" error={errores.termino}>
              <input id="termino" type="date" className={clsx('input', errores.termino && 'input-error')} value={datos.termino} onChange={cambiar('termino')} />
            </Campo>
          </div>
          <CampoMonto id="remuneracion" etiqueta="Remuneración mensual bruta" ayuda="Sueldo base más gratificación mensual. Si ganas comisiones, suma el promedio de los últimos 3 meses. Sin horas extra." valor={datos.remuneracion} onCambiar={poner('remuneracion')} />
          <CampoMonto id="asignaciones" etiqueta="Colación y movilización al mes" opcional ayuda="Cuentan para las indemnizaciones, pero no para las vacaciones." valor={datos.asignaciones} onCambiar={poner('asignaciones')} />
          {datos.causal === 'necesidades' && (
            <label className="flex items-start gap-2 text-sm text-secondary-700">
              <input type="checkbox" className="mt-1" checked={datos.avisoPrevio} onChange={(e) => poner('avisoPrevio')(e.target.checked)} />
              Me avisaron por escrito con 30 días o más de anticipación
            </label>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {numero('feriadoPendiente', 'Vacaciones de años anteriores sin usar', 'En días hábiles. Las de este último año las calculamos nosotros.', 200)}
            {numero('diasSinPagar', 'Días trabajados sin pagar', 'Del último mes', 30)}
          </div>
          {['necesidades', 'obra'].includes(datos.causal) && (
            <CampoMonto id="aporteAfc" etiqueta="Aporte del empleador al seguro de cesantía" opcional ayuda="Aparece en el certificado de la AFC. El empleador puede descontarlo de la indemnización." valor={datos.aporteAfc} onCambiar={poner('aporteAfc')} />
          )}
        </>
      )}
      resultado={listo ? (
        <>
          <p className="text-sm font-medium text-secondary-600">Tu finiquito estimado</p>
          <p className="font-heading text-4xl font-semibold text-primary-900">{formatearMonto(r.total)}</p>
          <dl className="mt-5 divide-y divide-secondary-200 border-y border-secondary-200">
            {r.items.map((i) => (
              <div key={i.clave} className="flex items-start justify-between gap-4 py-3 text-sm">
                <dt><span className="font-medium text-secondary-900">{i.concepto}</span><span className="block text-secondary-500">{i.detalle}</span></dt>
                <dd className="whitespace-nowrap font-semibold tabular-nums text-secondary-900">{i.monto < 0 ? `-${formatearMonto(-i.monto)}` : formatearMonto(i.monto)}</dd>
              </div>
            ))}
          </dl>
          <Avisos avisos={r.avisos} />
          {r.reclamo && (
            <div className="mt-4 rounded-lg bg-primary-50 px-4 py-3 text-sm text-primary-900">
              <p className="font-semibold">¿Crees que el despido fue injustificado?</p>
              <p className="mt-1">
                Si un tribunal te da la razón, podrías recibir hasta {formatearMonto(r.reclamo.extra)} más
                {r.reclamo.recargo ? `, con el recargo legal del ${r.reclamo.recargo}% sobre los años de servicio` : ''}. Tienes 60 días hábiles para demandar.
              </p>
            </div>
          )}
          <BotonCotizar area="laboral" origen="calculadora-finiquito" descripcion={resumenFiniquito(datos, r)} />
        </>
      ) : (
        <>
          <h2 className="font-heading text-xl font-semibold text-primary-900">Tu resultado aparece aquí</h2>
          <p className="mt-2 text-sm text-secondary-600">Completa las fechas de tu contrato y tu remuneración mensual.</p>
        </>
      )}
    >
      <InvitacionDiagnostico />
      <h2 className="font-heading text-2xl font-semibold text-primary-900">Cómo se calcula el finiquito</h2>
      <p><strong>Años de servicio.</strong> Si te despiden por necesidades de la empresa y trabajaste un año o más, te corresponde un mes de remuneración por cada año. Una fracción de más de 6 meses cuenta como un año completo. El tope legal es de 11 años.</p>
      <p><strong>Falta de aviso previo.</strong> Si no te avisaron con 30 días de anticipación, se suma un mes de remuneración.</p>
      <p><strong>Tope de 90 UF.</strong> Para estas indemnizaciones, la remuneración mensual se cuenta hasta {formatearMonto(90 * indicadores.uf.valor)}. Usamos la UF del {formatearFecha(indicadores.uf.fecha)} ({formatearMonto(indicadores.uf.valor)}), porque la ley considera la del último día del mes anterior al pago.</p>
      <p><strong>Vacaciones.</strong> Se pagan siempre, incluso si renunciaste. Acumulas 1,25 días hábiles por mes. Al pagarlos se suman los sábados, domingos y festivos que habrían caído en esos días.</p>
      <p><strong>Obra o faena.</strong> En contratos desde 2022 corresponden 2,5 días de remuneración por mes trabajado, y por la fracción de más de 15 días.</p>
      <p>El resultado es bruto. No incluye vacaciones progresivas, bonos especiales, beneficios de tu contrato colectivo ni descuentos por préstamos o cotizaciones.</p>
    </PaginaCalculadora>
  );
}
