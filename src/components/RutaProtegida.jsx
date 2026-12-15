import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { Cargando } from './ui/Basicos';

// Permisos solo de interfaz: la seguridad real está en el backend
export default function RutaProtegida({ roles, children }) {
  const { usuario, verificada } = useAuthStore();
  const ubicacion = useLocation();
  if (!verificada) return <Cargando texto="Verificando sesión..." />;
  if (!usuario) return <Navigate to={`/ingresar?volver=${encodeURIComponent(ubicacion.pathname)}`} replace />;
  if (roles && usuario.rol !== 'superadmin' && !roles.includes(usuario.rol)) {
    return <Navigate to={usuario.rol === 'cliente' ? '/mi-cuenta' : '/panel'} replace />;
  }
  return children;
}
