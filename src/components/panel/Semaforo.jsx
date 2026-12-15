import { clsx } from 'clsx';
import { SEMAFORO } from '../../domain/consultas';

export default function Semaforo({ valor }) {
  const s = SEMAFORO[valor];
  if (!s) return null;
  return (
    <span className="inline-flex items-center gap-1.5" title={s.etiqueta}>
      <span aria-hidden="true" className={clsx('h-2.5 w-2.5 rounded-full', s.clase)} />
      <span className="sr-only">{s.etiqueta}</span>
    </span>
  );
}
