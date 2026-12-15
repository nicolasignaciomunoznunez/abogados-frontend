import { useCallback, useRef, useState } from 'react';

/**
 * Reemplazo de window.confirm con el diálogo propio de la app.
 *
 *   const { confirmar, dialogo } = useConfirmacion();
 *   if (!(await confirmar({ titulo: '¿Eliminar X?', accion: 'Eliminar', peligro: true }))) return;
 *   ...
 *   <DialogoConfirmacion {...dialogo} />
 */
export function useConfirmacion() {
  const [opciones, setOpciones] = useState(null);
  const resolver = useRef(null);

  const confirmar = useCallback((nuevas) => new Promise((resolve) => {
    resolver.current = resolve;
    setOpciones(nuevas);
  }), []);

  const responder = useCallback((respuesta) => {
    resolver.current?.(respuesta);
    resolver.current = null;
    setOpciones(null);
  }, []);

  return {
    confirmar,
    dialogo: {
      abierto: !!opciones,
      ...(opciones || {}),
      onConfirmar: () => responder(true),
      onCancelar: () => responder(false),
    },
  };
}
