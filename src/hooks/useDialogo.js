import { useEffect, useId, useRef } from 'react';

const SELECTOR_ENFOCABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/** Elementos a los que se puede llegar con Tab dentro de `contenedor`, en orden. */
export function elementosEnfocables(contenedor) {
  if (!contenedor) return [];
  const todos = [...contenedor.querySelectorAll(SELECTOR_ENFOCABLE)];
  // Descarta los que no se ven (display:none, clase `hidden`). En jsdom nada tiene
  // tamaño, así que si ninguno lo tiene se usan todos.
  const visibles = todos.filter((el) => el.getClientRects().length > 0);
  return visibles.length > 0 ? visibles : todos;
}

/**
 * Comportamiento accesible de un diálogo modal:
 * - Al abrir, mueve el foco al elemento con `data-autofocus` o al propio panel.
 * - Tab y Shift+Tab quedan atrapados dentro del panel.
 * - Escape llama a `onCerrar`.
 * - Al cerrar, devuelve el foco al elemento que lo tenía antes de abrir.
 *
 * - Con diálogos anidados (una confirmación sobre un modal) solo responde el de arriba.
 *
 * Devuelve las props para el panel: `<div {...dialogo.props}>` y el id para el título.
 */
// Diálogos abiertos, el último es el que está encima
const pila = [];

export function useDialogo(activo, onCerrar) {
  const ref = useRef(null);
  const tituloId = useId();
  const onCerrarRef = useRef(onCerrar);

  useEffect(() => {
    onCerrarRef.current = onCerrar;
  }, [onCerrar]);

  useEffect(() => {
    if (!activo) return undefined;
    const panel = ref.current;
    if (!panel) return undefined;

    const anterior = document.activeElement;
    const inicial = panel.querySelector('[data-autofocus]') || panel;
    inicial.focus({ preventScroll: true });

    const marca = {};
    pila.push(marca);

    const handleKeyDown = (e) => {
      if (pila[pila.length - 1] !== marca) return;
      if (e.key === 'Escape') {
        onCerrarRef.current?.();
        return;
      }
      if (e.key !== 'Tab') return;
      const elementos = elementosEnfocables(panel);
      if (elementos.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const primero = elementos[0];
      const ultimo = elementos[elementos.length - 1];
      const actual = document.activeElement;
      const fuera = !panel.contains(actual);

      if (e.shiftKey && (actual === primero || actual === panel || fuera)) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && (actual === ultimo || fuera)) {
        e.preventDefault();
        primero.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      pila.splice(pila.indexOf(marca), 1);
      if (anterior && typeof anterior.focus === 'function' && document.contains(anterior)) {
        anterior.focus({ preventScroll: true });
      }
    };
  }, [activo]);

  return {
    ref,
    tituloId,
    props: {
      ref,
      role: 'dialog',
      'aria-modal': true,
      'aria-labelledby': tituloId,
      tabIndex: -1,
    },
  };
}
