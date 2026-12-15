import { clsx } from 'clsx';
import { useDialogo } from '../../hooks/useDialogo';

const ANCHOS = { sm: 'sm:max-w-md', md: 'sm:max-w-xl', lg: 'sm:max-w-2xl', xl: 'sm:max-w-5xl' };

/**
 * Armazón común de los modales: encabezado (título, línea de ayuda y cerrar),
 * contenido con scroll y barra de acciones siempre visible abajo.
 * En móvil ocupa toda la pantalla; desde sm es una ventana centrada.
 *
 * Para formularios, pon el <form id="..."> dentro de `children` y en `pie` usa
 * <button type="submit" form="..."> para que el botón quede fuera del scroll.
 */
export default function Modal({
  abierto,
  onCerrar,
  titulo,
  subtitulo,
  antetitulo,
  ancho = 'md',
  pie,
  sinRelleno = false,
  children,
}) {
  const dialogo = useDialogo(abierto, onCerrar);
  if (!abierto) return null;

  return (
    <div className="modal-backdrop">
      <div {...dialogo.props} className={clsx('modal-panel', ANCHOS[ancho])}>
        <div className="flex items-start gap-3 border-b border-secondary-200 px-4 py-3 sm:px-6 sm:py-4 flex-shrink-0">
          <div className="min-w-0 flex-1">
            {antetitulo && <p className="text-[13px] text-secondary-500 truncate">{antetitulo}</p>}
            <h2 id={dialogo.tituloId} className="text-lg font-semibold text-secondary-900 truncate">{titulo}</h2>
            {subtitulo && <p className="mt-0.5 text-sm text-secondary-500">{subtitulo}</p>}
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="-mr-2 p-2 rounded-lg text-secondary-500 hover:bg-secondary-100 hover:text-secondary-900"
          >
            <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className={clsx('flex-1 min-h-0 overflow-y-auto', !sinRelleno && 'px-4 py-5 sm:px-6')}>
          {children}
        </div>

        {pie && (
          <div className="flex flex-shrink-0 flex-wrap items-center gap-2 border-t border-secondary-200 bg-secondary-50 px-4 py-3 sm:px-6 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {pie}
          </div>
        )}
      </div>
    </div>
  );
}

/** Pie estándar: nota opcional a la izquierda, Cancelar y la acción principal a la derecha. */
export function PieModal({ nota, onCancelar, deshabilitado, children }) {
  return (
    <>
      <p className="hidden sm:block flex-1 text-[13px] text-secondary-500">{nota}</p>
      <div className="flex w-full sm:w-auto gap-2 [&>*]:flex-1 sm:[&>*]:flex-none">
        <button type="button" onClick={onCancelar} disabled={deshabilitado} className="btn-secondary">
          Cancelar
        </button>
        {children}
      </div>
    </>
  );
}
