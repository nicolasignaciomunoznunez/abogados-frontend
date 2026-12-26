import { useEffect, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { fotoAncha } from '../../domain/imagenes';

const SEGUNDOS = 6;
const DESLIZAR_PX = 50;

const sinMovimiento = () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

const Icono = ({ d }) => (
  <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d={d} /></svg>
);

// Carrusel de fotos con texto encima. Cada lámina: { id, foto, contenido }.
// Avanza solo; se detiene con el botón de pausa, el mouse encima, el foco del teclado o si la
// persona pidió menos movimiento en su equipo. En el celular se pasa con el dedo.
export default function Carrusel({ laminas, etiqueta }) {
  const [indice, setIndice] = useState(0);
  const [pausado, setPausado] = useState(sinMovimiento);
  const [encima, setEncima] = useState(false);
  const inicioToque = useRef(null);
  const total = laminas.length;
  const actual = indice % total;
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

  const boton = 'flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-primary-950/40 text-white hover:bg-primary-950/70 focus-visible:outline-white';

  return (
    <section
      aria-roledescription="carrusel"
      aria-label={etiqueta}
      className="relative overflow-hidden bg-primary-900 text-white"
      onMouseEnter={() => setEncima(true)}
      onMouseLeave={() => setEncima(false)}
      onFocus={(e) => setEncima(e.target.matches(':focus-visible'))}
      onBlur={() => setEncima(false)}
      onTouchStart={(e) => { inicioToque.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={alSoltar}
    >
      {/* Todas las láminas ocupan la misma celda: el alto es el de la más larga y no salta al cambiar */}
      <div className="grid">
        {laminas.map((l, i) => (
          <div
            key={l.id}
            role="group"
            aria-roledescription="lámina"
            aria-label={`${i + 1} de ${total}`}
            aria-hidden={i !== actual}
            inert={i !== actual}
            className={clsx('relative col-start-1 row-start-1 flex items-center transition-opacity duration-700 motion-reduce:transition-none', i === actual ? 'opacity-100' : 'opacity-0')}
          >
            <img
              {...fotoAncha(l.foto)}
              alt=""
              width="1600"
              height="900"
              loading={i === 0 ? 'eager' : 'lazy'}
              fetchPriority={i === 0 ? 'high' : 'low'}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-primary-950/75 sm:bg-transparent sm:bg-gradient-to-r sm:from-primary-950/95 sm:via-primary-950/75 sm:to-primary-950/20" />
            <div className="contenedor relative pb-24 pt-14 sm:pb-28 sm:pt-24">{l.contenido}</div>
          </div>
        ))}
      </div>

      {total > 1 && (
        <div className="absolute inset-x-0 bottom-5">
          <div className="contenedor flex items-center justify-between gap-4">
            <div className="flex">
              {laminas.map((l, i) => (
                <button key={l.id} type="button" aria-label={`Ver lámina ${i + 1}`} aria-current={i === actual} onClick={() => setIndice(i)} className="group flex h-11 items-center px-1 focus-visible:outline-white">
                  <span className={clsx('block h-1.5 rounded-full transition-all', i === actual ? 'w-8 bg-acento-400' : 'w-4 bg-white/50 group-hover:bg-white/80')} />
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button type="button" className={boton} aria-label={pausado ? 'Reanudar carrusel' : 'Pausar carrusel'} onClick={() => setPausado(!pausado)}>
                <Icono d={pausado ? 'M8 5l11 7-11 7V5z' : 'M9 5v14M15 5v14'} />
              </button>
              <button type="button" className={boton} aria-label="Lámina anterior" onClick={() => mover(-1)}><Icono d="M15 5l-7 7 7 7" /></button>
              <button type="button" className={boton} aria-label="Lámina siguiente" onClick={() => mover(1)}><Icono d="M9 5l7 7-7 7" /></button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
