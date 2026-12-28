import { useEffect, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { fotoAncha } from '../../domain/imagenes';

const SEGUNDOS = 6;
const DESLIZAR_PX = 50;

const sinMovimiento = () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

const Icono = ({ d }) => (
  <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d={d} /></svg>
);

// Portada como carpeta de expediente: cada lámina es una pestaña y la hoja azul se une con lo que
// venga debajo (el buscador). Las fotos van sin velo encima. Cada lámina:
// { id, foto, pestana, contenido, zoom, alto }. zoom y alto ajustan el recorte en el computador:
// zoom corre el centro de la foto a la derecha (para que la carpeta no tape lo importante) y alto
// es qué franja se ve (0% arriba, 100% abajo).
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

  const detenido = pausado || encima;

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
      <div className="relative h-60 sm:h-80 lg:absolute lg:inset-0 lg:h-auto">
        {laminas.map((l, i) => (
          <img
            key={l.id}
            {...fotoAncha(l.foto)}
            alt=""
            width="1600"
            height="900"
            loading={i === 0 ? 'eager' : 'lazy'}
            fetchPriority={i === 0 ? 'high' : 'low'}
            style={{ '--zoom': l.zoom || '100%', '--alto': l.alto || '50%' }}
            className={clsx('absolute inset-0 h-full w-full max-w-none object-cover transition-opacity duration-700 motion-reduce:transition-none lg:w-[var(--zoom)] lg:[object-position:50%_var(--alto)]', i === actual ? 'opacity-100' : 'opacity-0')}
          />
        ))}
        {total > 1 && (
          <button
            type="button"
            aria-label={pausado ? 'Reanudar carrusel' : 'Pausar carrusel'}
            onClick={() => setPausado(!pausado)}
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-primary-900/80 text-white hover:bg-primary-900 focus-visible:outline-white sm:right-6 sm:top-6"
          >
            <Icono d={pausado ? 'M8 5l11 7-11 7V5z' : 'M9 5v14M15 5v14'} />
          </button>
        )}
      </div>

      <div className="relative mx-auto -mt-11 w-full max-w-6xl lg:mt-0 lg:pt-20">
        <div className="lg:w-[39rem]">
          {total > 1 && (
            <div className="flex items-end gap-1 px-2 sm:px-4 lg:px-0">
              {laminas.map((l, i) => (
                <button
                  key={l.id}
                  type="button"
                  aria-current={i === actual}
                  onClick={() => setIndice(i)}
                  className={clsx('relative h-11 min-w-0 flex-auto overflow-hidden rounded-t-lg px-2 text-[13px] font-semibold focus-visible:z-10 focus-visible:-outline-offset-4 sm:flex-none sm:px-5 sm:text-sm',
                    i === actual ? 'bg-primary-900 text-white focus-visible:outline-white' : 'bg-acento-100 text-primary-900 hover:bg-acento-200')}
                >
                  {i === actual && <span key={`${actual}-${detenido}`} aria-hidden="true" className={clsx('absolute inset-x-0 top-0 h-1 origin-left bg-acento-400', !detenido && 'avance-lamina')} style={{ animationDuration: `${SEGUNDOS}s` }} />}
                  {l.pestana}
                </button>
              ))}
            </div>
          )}
          {/* Todas las láminas ocupan la misma celda: el alto es el de la más larga y no salta al cambiar */}
          <div className="grid bg-primary-900 lg:rounded-tr-lg">
            {laminas.map((l, i) => (
              <div
                key={l.id}
                role="group"
                aria-roledescription="lámina"
                aria-label={`${i + 1} de ${total}`}
                aria-hidden={i !== actual}
                inert={i !== actual}
                className={clsx('col-start-1 row-start-1 px-4 pb-6 pt-8 sm:px-6 lg:pb-8 lg:pr-12 lg:pt-12', i === actual ? 'transition-opacity duration-500 motion-reduce:transition-none' : 'opacity-0')}
              >
                {l.contenido}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
