import { clsx } from 'clsx';
import { useDialogo } from '../../hooks/useDialogo';

/**
 * Diálogo para confirmar una acción (sobre todo, eliminar). Se usa con useConfirmacion.
 * El botón principal nombra la acción ("Eliminar planta"), no "Aceptar".
 */
export default function DialogoConfirmacion({
  abierto,
  titulo,
  mensaje,
  accion = 'Confirmar',
  cancelar = 'Cancelar',
  peligro = false,
  onConfirmar,
  onCancelar,
}) {
  const dialogo = useDialogo(abierto, onCancelar);
  if (!abierto) return null;

  return (
    <div className="fixed inset-0 z-[60] !m-0 flex items-center justify-center bg-secondary-900/60 p-4">
      <div {...dialogo.props} role="alertdialog" className="modal-panel-chico">
        <div className="flex gap-4">
          {peligro && (
            <span aria-hidden="true" className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-error-50 text-error-700">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
              </svg>
            </span>
          )}
          <div className="min-w-0">
            <h2 id={dialogo.tituloId} className="text-lg font-semibold text-secondary-900">{titulo}</h2>
            {mensaje && <p className="mt-1.5 text-sm text-secondary-600 whitespace-pre-line">{mensaje}</p>}
          </div>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onCancelar} data-autofocus className="btn-secondary">{cancelar}</button>
          <button
            type="button"
            onClick={onConfirmar}
            className={clsx(peligro ? 'btn-danger' : 'btn-primary')}
          >
            {accion}
          </button>
        </div>
      </div>
    </div>
  );
}
