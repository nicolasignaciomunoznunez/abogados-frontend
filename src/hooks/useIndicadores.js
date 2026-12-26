import { useEffect, useState } from 'react';
import { publico } from '../services/estudio';
import { INDICADORES_RESPALDO } from '../domain/calculadoras';

// UF, UTM e ingreso mínimo vigentes. Parte con el respaldo para que la calculadora
// funcione al tiro, aunque el servidor esté despertando o no responda.
export function useIndicadores() {
  const [indicadores, setIndicadores] = useState(INDICADORES_RESPALDO);
  useEffect(() => {
    let vigente = true;
    publico.indicadores().then((r) => { if (vigente) setIndicadores(r.indicadores); }).catch(() => {});
    return () => { vigente = false; };
  }, []);
  return indicadores;
}
