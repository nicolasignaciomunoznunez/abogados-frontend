import { useEffect, useRef, useState } from 'react';
import { clsx } from 'clsx';
import FotoAncha from './FotoAncha';

const SEGUNDOS = 6;
const DESLIZAR_PX = 50;

const sinMovimiento = () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

const Icono = ({ d }) => (
  <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d={d} /></svg>
);

// Carrusel con la foto de borde a borde. Cada lámina: { id, foto, contenido }; el contenido es la
// ficha blanca. `children` es el texto fijo que va sobre la foto; el degradado oscurece solo ese lado.
// Avanza solo; se detiene con el botón de pausa, el mouse sobre la ficha o los botones, el foco del
// teclado o si la persona pidió menos movimiento en su equipo. En el celular se pasa con el dedo.
export default function Carrusel({ laminas, etiqueta, children }) {
  const [indice, setIndice] = useState(0);
  const [pausado, setPausado] = useState(sinMovimiento);
  const [encima, setEncima] = useState(false);
  const [primeraLista, setPrimeraLista] = useState(false);
  const [vistas, setVistas] = useState([]);
  const inicioToque = useRef(null);
  const total = laminas.length;
  const actual = indice % total;
  if (!vistas.includes(actual)) setVistas([...vistas, actual]);
  // Solo se bajan las fotos ya vistas y la que sigue, y esa después de mostrar la primera
  const conFoto = (i) => i === actual || vistas.includes(i) || (primeraLista && i === (actual + 1) % total);
  const mover = (paso) => setIndice((actual + paso + total) % total);

  useEffect(() => {
    if (pausado || encima || total < 2) return undefined;
    const t = setTimeout(() => setIndice((actual + 1) % total), SEGUNDOS * 1000);
    return () => clearTimeout(t);
  }, [actual, pausado, encima, total]);

  const alSoltar = (e) => {
    if (!inicioToque.current) return;
    const { clientX, clientY } = e.changedTouches[0];
    const dx = clientX - inicioToque.current.x;
    const dy = clientY - inicioToque.current.y;
    inicioToque.current = null;
    if (Math.abs(dx) > DESLIZAR_PX && Math.abs(dx) > Math.abs(dy)) mover(dx < 0 ? 1 : -1);
  };

  return (
    <div
      className="relative isolate overflow-hidden bg-primary-950"
      onTouchStart={(e) => { inicioToque.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={alSoltar}
    >
      <div className="absolute inset-0 -z-10">
        {laminas.map((l, i) => conFoto(i) && (
          <FotoAncha
            key={l.id}
            nombre={l.foto}
            fetchPriority={i === 0 ? 'high' : 'low'}
            onLoad={() => setPrimeraLista(true)}
            className={clsx('absolute inset-0 h-full w-full object-cover transition-opacity duration-700 motion-reduce:transition-none', i === actual ? 'opacity-100' : 'opacity-0')}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-primary-950 via-primary-950/80 via-60% to-primary-950/0 lg:bg-gradient-to-r lg:from-primary-950/95 lg:via-primary-950/75 lg:via-40% lg:to-75%" />
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 pb-6 pt-32 sm:px-6 sm:pb-10 sm:pt-56 lg:h-[clamp(34rem,calc(100svh-13rem),44rem)] lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12 lg:py-10">
        <div className="self-center">{children}</div>

        <section
          aria-roledescription="carrusel"
          aria-label={etiqueta}
          className="sm:max-w-md lg:self-end"
          onMouseEnter={() => setEncima(true)}
          onMouseLeave={() => setEncima(false)}
          onFocus={(e) => setEncima(e.target.matches(':focus-visible'))}
          onBlur={() => setEncima(false)}
        >
          {/* Todas las fichas ocupan la misma celda: el alto es el de la más larga y no salta al cambiar */}
          <div className="grid">
            {laminas.map((l, i) => (
              <div
                key={l.id}
                role="group"
                aria-roledescription="lámina"
                aria-label={`${i + 1} de ${total}`}
                aria-hidden={i !== actual}
                inert={i !== actual}
                className={clsx('col-start-1 row-start-1 rounded-xl bg-white p-5 shadow-xl ring-1 ring-primary-950/5 sm:p-6', i === actual ? 'transition-opacity duration-500 motion-reduce:transition-none' : 'opacity-0')}
              >
                {l.contenido}
              </div>
            ))}
          </div>

          {total > 1 && (
            <div className="absolute right-3 top-3 z-10 flex items-center rounded-full bg-primary-950/70 px-2 sm:right-6 sm:top-6">
              {laminas.map((l, i) => (
                <button key={l.id} type="button" aria-label={`Ver lámina ${i + 1}`} aria-current={i === actual} onClick={() => setIndice(i)} className="group flex h-11 items-center px-1 focus-visible:outline-white">
                  <span className={clsx('block h-1.5 rounded-full transition-all', i === actual ? 'w-6 bg-acento-400' : 'w-3 bg-white/60 group-hover:bg-white')} />
                </button>
              ))}
              <button type="button" className="ml-1 flex h-11 w-9 items-center justify-center text-white focus-visible:outline-white" aria-label={pausado ? 'Reanudar carrusel' : 'Pausar carrusel'} onClick={() => setPausado(!pausado)}>
                <Icono d={pausado ? 'M8 5l11 7-11 7V5z' : 'M9 5v14M15 5v14'} />
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
