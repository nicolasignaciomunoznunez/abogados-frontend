import { useCallback, useEffect, useRef, useState } from 'react';
import { mensajeError } from '../services/api';

/**
 * Carga datos de la API: { datos, cargando, error, recargar, setDatos }.
 * `deps` decide cuándo volver a pedir (como useEffect).
 */
export function useCarga(funcion, deps = []) {
  const [estado, setEstado] = useState({ datos: null, cargando: true, error: null });
  const ultima = useRef(0);
  const fn = useRef(funcion);
  fn.current = funcion;

  const recargar = useCallback(async ({ silenciosa = false } = {}) => {
    const id = ++ultima.current;
    if (!silenciosa) setEstado((e) => ({ ...e, cargando: true, error: null }));
    try {
      const datos = await fn.current();
      if (id === ultima.current) setEstado({ datos, cargando: false, error: null });
      return datos;
    } catch (error) {
      if (id === ultima.current) setEstado((e) => ({ ...e, cargando: false, error: mensajeError(error) }));
      return null;
    }
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { recargar(); }, deps);

  const setDatos = useCallback((actualizar) => {
    setEstado((e) => ({ ...e, datos: typeof actualizar === 'function' ? actualizar(e.datos) : actualizar }));
  }, []);

  return { ...estado, recargar, setDatos };
}
