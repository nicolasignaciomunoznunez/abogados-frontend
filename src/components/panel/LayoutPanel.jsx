import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { clsx } from 'clsx';
import { Logo } from '../sitio/LayoutSitio';
import { useAuthStore, esAdmin } from '../../stores/authStore';
import { useEstudioStore } from '../../stores/estudioStore';
import { useSeguimientoStore } from '../../stores/seguimientoStore';

const ICONOS = {
  bandeja: 'M4 13h4l2 3h4l2-3h4M5 5h14l1 8v6H4v-6l1-8z',
  consultas: 'M8 10h8M8 14h5M5 4h14v12H9l-4 4V4z',
  cotizaciones: 'M7 3h7l5 5v13H7V3zM14 3v5h5M10 13h6M10 17h6',
  seguimiento: 'M6 3h3l2 5-2.5 1.5a11 11 0 006 6L16 13l5 2v3a3 3 0 01-3 3A15 15 0 013 6a3 3 0 013-3z',
  casos: 'M4 8h16v11H4V8zM9 8V5h6v3M4 13h16',
  agenda: 'M7 3v4M17 3v4M4 9h16M5 5h14v15H5V5zM9 13h2M13 13h2M9 16.5h2',
  plantillas: 'M4 6h16M4 12h10M4 18h7',
  faq: 'M9.5 9a2.5 2.5 0 115 0c0 1.5-2.5 2-2.5 4M12 17h.01M12 3a9 9 0 100 18 9 9 0 000-18z',
  catalogo: 'M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z',
  metricas: 'M5 19V10M12 19V5M19 19v-7',
};

const MENU = [
  { a: '/panel', texto: 'Bandeja', icono: 'bandeja', fin: true },
  { a: '/panel/consultas', texto: 'Consultas', icono: 'consultas' },
  { a: '/panel/cotizaciones', texto: 'Cotizaciones', icono: 'cotizaciones' },
  { a: '/panel/seguimiento', texto: 'Llamar hoy', icono: 'seguimiento' },
  { a: '/panel/casos', texto: 'Casos', icono: 'casos' },
  { a: '/panel/agenda', texto: 'Agenda', icono: 'agenda' },
  { a: '/panel/plantillas', texto: 'Plantillas', icono: 'plantillas' },
  { a: '/panel/faq', texto: 'Preguntas frecuentes', icono: 'faq', admin: true },
  { a: '/panel/catalogo', texto: 'Catálogo y ajustes', icono: 'catalogo', admin: true },
  { a: '/panel/metricas', texto: 'Métricas', icono: 'metricas', admin: true },
];

const CADA_MS = 5 * 60 * 1000;

const ROL = { superadmin: 'Superadmin', admin: 'Administración', abogado: 'Abogado' };

export default function LayoutPanel() {
  const { usuario, salir } = useAuthStore();
  const { estudio, cargar } = useEstudioStore();
  const { lista, cargar: cargarSeguimiento } = useSeguimientoStore();
  const [abierto, setAbierto] = useState(false);
  const { pathname } = useLocation();
  const navegar = useNavigate();

  useEffect(() => { cargar(); }, [cargar]);
  // El número de "Llamar hoy" se mantiene al día mientras el panel está a la vista
  useEffect(() => {
    cargarSeguimiento();
    const id = setInterval(() => { if (!document.hidden) cargarSeguimiento(); }, CADA_MS);
    return () => clearInterval(id);
  }, [cargarSeguimiento]);
  useEffect(() => { setAbierto(false); }, [pathname]);

  const cerrarSesion = async () => {
    await salir();
    navegar('/ingresar');
  };

  const menu = MENU.filter((m) => !m.admin || esAdmin(usuario));

  const barra = (
    <div className="flex h-full flex-col bg-primary-950 text-primary-100">
      <Link to="/panel" className="flex h-16 items-center px-5"><Logo nombre={estudio.nombre} claro /></Link>
      <nav aria-label="Panel" className="flex-1 space-y-1 px-3 py-4">
        {menu.map((m) => (
          <NavLink
            key={m.a}
            to={m.a}
            end={m.fin}
            className={({ isActive }) => clsx(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium',
              isActive ? 'bg-primary-800 text-white' : 'text-primary-200 hover:bg-primary-900 hover:text-white'
            )}
          >
            <svg aria-hidden="true" className="h-5 w-5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d={ICONOS[m.icono]} />
            </svg>
            {m.texto}
            {m.icono === 'seguimiento' && lista?.length > 0 && (
              <span className="ml-auto rounded-full bg-acento-500 px-2 text-xs font-semibold text-primary-950">{lista.length}</span>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-primary-900 p-4">
        <p className="truncate text-sm font-medium text-white">{usuario?.nombre}</p>
        <p className="text-xs text-primary-300">{ROL[usuario?.rol] || usuario?.rol}</p>
        <div className="mt-3 flex gap-3 text-xs">
          <Link to="/" className="text-primary-200 hover:text-white">Ver web</Link>
          <button type="button" onClick={cerrarSesion} className="text-primary-200 hover:text-white">Cerrar sesión</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-secondary-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{barra}</aside>
      {abierto && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Cerrar menú" className="absolute inset-0 bg-secondary-900/50" onClick={() => setAbierto(false)} />
          <aside className="relative h-full w-64">{barra}</aside>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-secondary-200 bg-white px-4 lg:hidden">
          <button type="button" className="btn-ghost" onClick={() => setAbierto(true)} aria-label="Abrir menú">
            <svg aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
          <span className="font-heading font-semibold text-primary-900">{estudio.nombre}</span>
        </header>
        <main id="contenido" className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
