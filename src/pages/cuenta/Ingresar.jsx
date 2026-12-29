import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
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
  const [codigo, setCodigo] = useState('');
  const [pideCodigo, setPideCodigo] = useState(false);
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const inicio = (u) => destinoSeguro(params.get('volver')) || (esEstudio(u) ? '/panel' : '/mi-cuenta');
  if (usuario) return <Navigate to={inicio(usuario)} replace />;

  // Sin código, el servidor le manda uno nuevo al equipo del estudio
  const entrar = async (codigoCorreo) => {
    setError(null);
    setEnviando(true);
    try {
      const u = await ingresar(email.trim(), password, codigoCorreo);
      if (u.requiereCodigo) {
        if (pideCodigo) toast.success(u.message);
        setCodigo('');
        setPideCodigo(true);
        return;
      }
      navegar(inicio(u), { replace: true });
    } catch (err) {
      setError(mensajeError(err, 'No pudimos iniciar sesión'));
    } finally {
      setEnviando(false);
    }
  };

  if (pideCodigo) {
    return (
      <TarjetaAuth titulo="Revisa tu correo" descripcion={`Te enviamos un código de 6 dígitos a ${email.trim()}. Vence en 15 minutos.`}>
        <form onSubmit={(e) => { e.preventDefault(); entrar(codigo); }} className="space-y-4">
          <Campo id="codigo" etiqueta="Código">
            <input id="codigo" inputMode="numeric" autoComplete="one-time-code" autoFocus maxLength={6} className="input text-center text-2xl tracking-[0.5em]" value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))} />
          </Campo>
          {error && <p role="alert" className="text-sm text-error-600">{error}</p>}
          <button type="submit" className="btn-primary w-full" disabled={enviando || codigo.length !== 6}>{enviando && <Spinner className="h-4 w-4" />}Entrar</button>
        </form>
        <div className="mt-6 flex justify-between text-sm">
          <button type="button" className="text-primary-700 hover:underline" disabled={enviando} onClick={() => entrar()}>Enviar otro código</button>
          <button type="button" className="text-primary-700 hover:underline" onClick={() => { setPideCodigo(false); setError(null); }}>Volver</button>
        </div>
      </TarjetaAuth>
    );
  }

  return (
    <TarjetaAuth titulo="Ingresar" descripcion="Acceso para clientes y equipo del estudio.">
      <form onSubmit={(e) => { e.preventDefault(); entrar(); }} className="space-y-4">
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
