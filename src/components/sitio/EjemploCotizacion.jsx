import { clsx } from 'clsx';

const PASOS = [
  { t: 'Cuéntanos tu caso', d: 'Un formulario breve. Puedes adjuntar documentos.' },
  { t: 'Compara tus opciones', d: 'Recibes la cotización por correo, con el detalle de cada plan.' },
  { t: 'Aprueba en línea', d: 'Eliges un plan y confirmas con tu nombre. También puedes rechazarla.' },
];

const PLANES = [
  { nombre: 'Asesoría', precio: '$54.000', texto: 'Orientación para hacer los trámites por tu cuenta.', incluye: ['Revisión de finiquito'] },
  { nombre: 'Negociación', precio: '$250.000', texto: 'Buscamos un acuerdo sin ir a juicio.', incluye: ['Revisión de finiquito', 'Negociación con el empleador'], recomendado: true },
  { nombre: 'Juicio completo', precio: '$450.000 + 15%', texto: 'Te representamos hasta la sentencia. El 15% es de lo que se obtenga.', incluye: ['Demanda y audiencias', 'Sentencia de primera instancia'] },
];

// Muestra cómo es la cotización que recibe el cliente. Los montos son de ejemplo, no del catálogo.
export default function EjemploCotizacion() {
  return (
    <section id="tu-cotizacion" className="scroll-mt-16 bg-primary-50">
      <div className="contenedor py-16 lg:py-20">
        <h2 className="max-w-2xl text-balance font-heading text-3xl font-semibold text-primary-900 sm:text-4xl">Así es la cotización que recibes</h2>
        <ol className="mt-8 grid gap-5 sm:grid-cols-3 sm:gap-8">
          {PASOS.map((p, i) => (
            <li key={p.t} className="flex gap-4">
              <span aria-hidden="true" className="font-heading text-3xl font-semibold leading-none text-acento-600">{i + 1}</span>
              <div>
                <h3 className="font-semibold text-primary-900">{p.t}</h3>
                <p className="mt-1 text-sm text-secondary-600">{p.d}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-10 rounded-sm bg-white p-5 shadow-xl ring-1 ring-primary-950/5 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b-2 border-primary-900 pb-4">
            <p className="font-heading text-xl font-semibold text-primary-900">Cotización por despido injustificado</p>
            <p className="text-sm text-secondary-600">Ejemplo con montos referenciales</p>
          </div>
          <ul className="grid lg:grid-cols-3">
            {PLANES.map((p) => (
              <li key={p.nombre} className={clsx('border-b border-secondary-200 py-6 last:border-b-0 last:pb-0 lg:border-b-0 lg:px-6 lg:pb-0 lg:first:pl-0 lg:last:pr-0', p.recomendado && 'lg:border-x')}>
                <p className="flex flex-wrap items-center gap-2 font-semibold text-secondary-900">
                  {p.nombre}
                  {p.recomendado && <span className="badge bg-acento-100 text-acento-800">Recomendado</span>}
                </p>
                <p className="mt-2 font-heading text-3xl font-semibold tracking-tight text-primary-900">{p.precio}</p>
                <p className="mt-2 text-sm text-secondary-600">{p.texto}</p>
                <ul className="mt-4 space-y-1.5 text-sm text-secondary-700">
                  {p.incluye.map((t) => <li key={t} className="flex gap-2"><span aria-hidden="true" className="text-success-700">✓</span>{t}</li>)}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
