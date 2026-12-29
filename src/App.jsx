import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import LayoutSitio from './components/sitio/LayoutSitio';
import LayoutPanel from './components/panel/LayoutPanel';
import RutaProtegida from './components/RutaProtegida';
import { Cargando } from './components/ui/Basicos';
import Inicio from './pages/sitio/Inicio';

// Web pública. El inicio va en el archivo principal: es la página que más se visita
const Areas = lazy(() => import('./pages/sitio/Areas'));
const DetalleArea = lazy(() => import('./pages/sitio/DetalleArea'));
const Equipo = lazy(() => import('./pages/sitio/Equipo'));
const Calculadoras = lazy(() => import('./pages/sitio/calculadoras/Calculadoras'));
const CalculadoraFiniquito = lazy(() => import('./pages/sitio/calculadoras/CalculadoraFiniquito'));
const CalculadoraPension = lazy(() => import('./pages/sitio/calculadoras/CalculadoraPension'));
const DiagnosticoDespido = lazy(() => import('./pages/sitio/DiagnosticoDespido'));
const Dudas = lazy(() => import('./pages/sitio/Dudas'));
const Cotizar = lazy(() => import('./pages/sitio/Cotizar'));
const Seguimiento = lazy(() => import('./pages/sitio/Seguimiento'));
const CotizacionCliente = lazy(() => import('./pages/sitio/CotizacionCliente'));
const CasoCliente = lazy(() => import('./pages/sitio/CasoCliente'));
const Agendar = lazy(() => import('./pages/sitio/Agendar'));
const ReunionCliente = lazy(() => import('./pages/sitio/ReunionCliente'));
const NoEncontrada = lazy(() => import('./pages/sitio/NoEncontrada'));

// Cuenta
const Ingresar = lazy(() => import('./pages/cuenta/Ingresar'));
const Registro = lazy(() => import('./pages/cuenta/Registro'));
const OlvideContrasena = lazy(() => import('./pages/cuenta/OlvideContrasena'));
const RestablecerContrasena = lazy(() => import('./pages/cuenta/RestablecerContrasena'));
const MiCuenta = lazy(() => import('./pages/cuenta/MiCuenta'));
const MiCaso = lazy(() => import('./pages/cuenta/MiCaso'));

// Panel del estudio
const Bandeja = lazy(() => import('./pages/panel/Bandeja'));
const ListaConsultas = lazy(() => import('./pages/panel/ListaConsultas'));
const DetalleConsulta = lazy(() => import('./pages/panel/DetalleConsulta'));
const ListaCotizaciones = lazy(() => import('./pages/panel/ListaCotizaciones'));
const LlamarHoy = lazy(() => import('./pages/panel/LlamarHoy'));
const EditorCotizacion = lazy(() => import('./pages/panel/EditorCotizacion'));
const ListaCasos = lazy(() => import('./pages/panel/ListaCasos'));
const DetalleCaso = lazy(() => import('./pages/panel/DetalleCaso'));
const Agenda = lazy(() => import('./pages/panel/Agenda'));
const HorariosAgenda = lazy(() => import('./pages/panel/HorariosAgenda'));
const Plantillas = lazy(() => import('./pages/panel/Plantillas'));
const Catalogo = lazy(() => import('./pages/panel/Catalogo'));
const PreguntasFrecuentes = lazy(() => import('./pages/panel/PreguntasFrecuentes'));
const Metricas = lazy(() => import('./pages/panel/Metricas'));

const ESTUDIO = ['abogado', 'admin'];
const ADMIN = ['admin'];

export default function App() {
  return (
    <Suspense fallback={<Cargando />}>
      <Routes>
        <Route element={<LayoutSitio />}>
          <Route index element={<Inicio />} />
          <Route path="areas" element={<Areas />} />
          <Route path="areas/:slug" element={<DetalleArea />} />
          <Route path="equipo" element={<Equipo />} />
          <Route path="calculadoras" element={<Calculadoras />} />
          <Route path="calculadoras/finiquito" element={<CalculadoraFiniquito />} />
          <Route path="calculadoras/pension-de-alimentos" element={<CalculadoraPension />} />
          <Route path="diagnostico/despido" element={<DiagnosticoDespido />} />
          <Route path="dudas" element={<Dudas />} />
          <Route path="cotizar" element={<Cotizar />} />
          <Route path="seguimiento/:codigo" element={<Seguimiento />} />
          <Route path="cotizacion/:codigo" element={<CotizacionCliente />} />
          <Route path="caso/:codigo" element={<CasoCliente />} />
          <Route path="agendar" element={<Agendar />} />
          <Route path="reunion/:codigo" element={<ReunionCliente />} />
          <Route path="ingresar" element={<Ingresar />} />
          <Route path="registro" element={<Registro />} />
          <Route path="olvide-contrasena" element={<OlvideContrasena />} />
          <Route path="restablecer-contrasena/:token" element={<RestablecerContrasena />} />
          <Route path="mi-cuenta" element={<RutaProtegida roles={['cliente']}><MiCuenta /></RutaProtegida>} />
          <Route path="mi-cuenta/casos/:id" element={<RutaProtegida roles={['cliente']}><MiCaso /></RutaProtegida>} />
          <Route path="*" element={<NoEncontrada />} />
        </Route>

        <Route path="panel" element={<RutaProtegida roles={ESTUDIO}><LayoutPanel /></RutaProtegida>}>
          <Route index element={<Bandeja />} />
          <Route path="consultas" element={<ListaConsultas />} />
          <Route path="consultas/:id" element={<DetalleConsulta />} />
          <Route path="cotizaciones" element={<ListaCotizaciones />} />
          <Route path="cotizaciones/:id" element={<EditorCotizacion />} />
          <Route path="seguimiento" element={<LlamarHoy />} />
          <Route path="casos" element={<ListaCasos />} />
          <Route path="casos/:id" element={<DetalleCaso />} />
          <Route path="agenda" element={<Agenda />} />
          <Route path="agenda/horarios" element={<HorariosAgenda />} />
          <Route path="plantillas" element={<Plantillas />} />
          <Route path="faq" element={<RutaProtegida roles={ADMIN}><PreguntasFrecuentes /></RutaProtegida>} />
          <Route path="catalogo" element={<RutaProtegida roles={ADMIN}><Catalogo /></RutaProtegida>} />
          <Route path="metricas" element={<RutaProtegida roles={ADMIN}><Metricas /></RutaProtegida>} />
          <Route path="*" element={<Navigate to="/panel" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
