import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { clsx } from 'clsx';
import { useEstudioStore } from '../../stores/estudioStore';
import { useAuthStore, esEstudio } from '../../stores/authStore';
import BarraMovil from './BarraMovil';
import BotonWhatsapp from './BotonWhatsapp';

export function Logo({ nombre, claro = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg aria-hidden="true" viewBox="0 0 32 32" className="h-8 w-8 flex-shrink-0">
        <rect width="32" height="32" rx="6" fill={claro ? '#ffffff1a' : '#1b2a41'} />
        <path d="M16 6v20M9 26h14M8 11h16M11 11l-3.5 7h7L11 11zm10 0l-3.5 7h7L21 11z" stroke="#c19e62" strokeWidth="1.8" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <span className={clsx('font-heading text-lg font-semibold leading-tight', claro ? 'text-white' : 'text-primary-900')}>{nombre}</span>
    </span>
  );
}

const ENLACES = [
  { a: '/areas', texto: 'Áreas' },
  { a: '/equipo', texto: 'Equipo' },
  { a: '/calculadoras', texto: 'Calculadoras' },
  { a: '/dudas', texto: 'Preguntas frecuentes' },
];

// Estas páginas traen su propio botón de WhatsApp (con el código del caso cuando existe)
const CON_BOTON_PROPIO = /^\/(cotizar|seguimiento|cotizacion|diagnostico)(\/|$)/;

// Páginas informativas: en el celular llevan la barra fija "Cotizar" + WhatsApp
const CON_BARRA = /^\/((areas|equipo|calculadoras|dudas)(\/|$)|$)/;

export default function LayoutSitio() {
  const { estudio, areas, cargar } = useEstudioStore();
  const usuario = useAuthStore((s) => s.usuario);
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => { cargar(); }, [cargar]);
  useEffect(() => { setMenu(false); window.scrollTo(0, 0); }, [pathname]);

  const conBarra = CON_BARRA.test(pathname);

  // "Agendar" aparece solo si algún abogado recibe reservas
  const enlaces = estudio.agendaDisponible ? [...ENLACES, { a: '/agendar', texto: 'Agendar reunión' }] : ENLACES;
  const cuenta = usuario ? (esEstudio(usuario) ? '/panel' : '/mi-cuenta') : '/ingresar';

  return (
    <div className={clsx('flex min-h-screen flex-col bg-white', conBarra && 'pb-16 lg:pb-0')}>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 btn-primary">Saltar al contenido</a>
      <header className="sticky top-0 z-40 border-b border-secondary-200 bg-white/95 backdrop-blur">
        <div className="contenedor flex h-16 items-center justify-between gap-4">
          <Link to="/" aria-label={`${estudio.nombre}, inicio`}><Logo nombre={estudio.nombre} /></Link>
          <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
            {enlaces.map((e) => (
              <NavLink key={e.a} to={e.a} className={({ isActive }) => clsx('rounded-lg px-3 py-2 text-sm font-medium', isActive ? 'text-primary-800' : 'text-secondary-600 hover:text-primary-800')}>
                {e.texto}
              </NavLink>
            ))}
            <Link to={cuenta} className="rounded-lg px-3 py-2 text-sm font-medium text-secondary-600 hover:text-primary-800">
              {usuario ? 'Mi cuenta' : 'Ingresar'}
            </Link>
            <Link to="/cotizar" className="btn-acento ml-2">Cotiza tu caso</Link>
          </nav>
          <button type="button" className="btn-ghost lg:hidden" aria-expanded={menu} aria-controls="menu-movil" onClick={() => setMenu(!menu)}>
            <span className="sr-only">Menú</span>
            <svg aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" d={menu ? 'M6 18L18 6M6 6l12 12' : 'M4 7h16M4 12h16M4 17h16'} />
            </svg>
          </button>
        </div>
        {menu && (
          <nav id="menu-movil" aria-label="Principal" className="border-t border-secondary-200 bg-white lg:hidden">
            <div className="contenedor flex flex-col py-2">
              {enlaces.map((e) => <Link key={e.a} to={e.a} className="py-3 text-secondary-700">{e.texto}</Link>)}
              <Link to={cuenta} className="py-3 text-secondary-700">{usuario ? 'Mi cuenta' : 'Ingresar'}</Link>
              <Link to="/cotizar" className="btn-acento my-2">Cotiza tu caso</Link>
            </div>
          </nav>
        )}
      </header>

      <main id="contenido" tabIndex={-1} className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-primary-950 text-primary-100">
        <div className="contenedor grid gap-8 py-12 sm:grid-cols-3">
          <div>
            <Logo nombre={estudio.nombre} claro />
            <p className="mt-3 text-sm text-primary-200">Respondemos tu consulta en menos de {estudio.horasRespuesta} horas hábiles.</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Áreas de práctica</p>
            <ul className="mt-3 space-y-2 text-sm">
              {areas.map((a) => <li key={a.id}><Link className="hover:text-white" to={`/areas/${a.slug}`}>{a.nombre}</Link></li>)}
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Atención</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link className="hover:text-white" to="/cotizar">Cotiza tu caso</Link></li>
              <li><Link className="hover:text-white" to="/calculadoras/finiquito">Calculadora de finiquito</Link></li>
              <li><Link className="hover:text-white" to="/calculadoras/pension-de-alimentos">Calculadora de pensión de alimentos</Link></li>
              {estudio.agendaDisponible && <li><Link className="hover:text-white" to="/agendar">Agendar reunión</Link></li>}
              <li><Link className="hover:text-white" to="/dudas">Preguntas frecuentes</Link></li>
              <li><Link className="hover:text-white" to="/ingresar">Acceso clientes y equipo</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-primary-900 py-4 text-center text-xs text-primary-300">
          © {new Date().getFullYear()} {estudio.nombre}. La información de esta web es referencial y no constituye asesoría legal.
        </div>
      </footer>

      {!CON_BOTON_PROPIO.test(pathname) && <BotonWhatsapp flotante soloIcono={pathname === '/'} className={conBarra && 'max-lg:hidden'} />}
      {conBarra && <BarraMovil />}
    </div>
  );
}
