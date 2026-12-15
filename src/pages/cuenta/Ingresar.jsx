import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore, esEstudio } from '../../stores/authStore';
import { mensajeError } from '../../services/api';
import TarjetaAuth from '../../components/sitio/TarjetaAuth';
import Campo from '../../components/ui/Campo';
import Spinner from '../../components/ui/Spinner';

// Solo acepta rutas internas en ?volver= (evita redirecciones a otros sitios)
const destinoSeguro = (v) => (v && v.startsWith('/') && !v.startsWith('//') ? v : null);

export default function Ingresar() {
  const { usuario, ingresar } = useAuthStore();
  const [params] = useSearchParams();
  const navegar = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const inicio = (u) => destinoSeguro(params.get('volver')) || (esEstudio(u) ? '/panel' : '/mi-cuenta');
  if (usuario) return <Navigate to={inicio(usuario)} replace />;

  const enviar = async (e) => {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      const u = await ingresar(email.trim(), password);
      navegar(inicio(u), { replace: true });
    } catch (err) {
      setError(mensajeError(err, 'No pudimos iniciar sesión'));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <TarjetaAuth titulo="Ingresar" descripcion="Acceso para clientes y equipo del estudio.">
      <form onSubmit={enviar} className="space-y-4">
        <Campo id="email" etiqueta="Email">
          <input id="email" type="email" autoComplete="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Campo>
        <Campo id="password" etiqueta="Contraseña">
          <input id="password" type="password" autoComplete="current-password" required className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Campo>
        {error && <p role="alert" className="text-sm text-error-600">{error}</p>}
        <button type="submit" className="btn-primary w-full" disabled={enviando}>{enviando && <Spinner className="h-4 w-4" />}Ingresar</button>
      </form>
      <div className="mt-6 flex justify-between text-sm">
        <Link to="/olvide-contrasena" className="text-primary-700 hover:underline">Olvidé mi contraseña</Link>
        <Link to="/registro" className="text-primary-700 hover:underline">Crear cuenta</Link>
      </div>
      <p className="mt-6 text-xs text-secondary-500">No necesitas cuenta para cotizar: el link del correo te deja ver y aprobar tu cotización.</p>
    </TarjetaAuth>
  );
}
