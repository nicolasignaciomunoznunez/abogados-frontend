import ErrorCampo from './ErrorCampo';

/**
 * Etiqueta, control, ayuda y error de un campo de formulario.
 * `id` debe coincidir con el id del control que va en `children`.
 */
export default function Campo({ id, etiqueta, opcional = false, ayuda, error, children, className = '' }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-secondary-700">
        {etiqueta}
        {opcional && <span className="ml-1 font-normal text-secondary-500">(opcional)</span>}
      </label>
      {children}
      {error ? (
        <div className="mt-1.5"><ErrorCampo mensaje={error} /></div>
      ) : (
        ayuda && <p className="mt-1.5 text-xs text-secondary-500">{ayuda}</p>
      )}
    </div>
  );
}
