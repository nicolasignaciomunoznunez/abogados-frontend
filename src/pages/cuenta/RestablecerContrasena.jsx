import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { auth } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import TarjetaAuth from '../../components/sitio/TarjetaAuth';
import Campo from '../../components/ui/Campo';
import Spinner from '../../components/ui/Spinner';

export default function RestablecerContrasena() {
  const { token } = useParams();
  const navegar = useNavigate();
  const [password, setPassword] = useState('');
  const [repetir, setRepetir] = useState('');
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    if (password.length < 8) return setError('La contraseña debe tener al menos 8 caracteres');
    if (password !== repetir) return setError('Las contraseñas no coinciden');
    setEnviando(true);
    setError(null);
    try {
      await auth.restablecer(token, password);
      toast.success('Contraseña actualizada. Ya puedes ingresar.');
      navegar('/ingresar');
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <TarjetaAuth titulo="Nueva contraseña">
      <form onSubmit={enviar} className="space-y-4">
        <Campo id="password" etiqueta="Nueva contraseña" ayuda="Mínimo 8 caracteres"><input id="password" type="password" autoComplete="new-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} /></Campo>
        <Campo id="repetir" etiqueta="Repite la contraseña"><input id="repetir" type="password" autoComplete="new-password" className="input" value={repetir} onChange={(e) => setRepetir(e.target.value)} /></Campo>
        {error && <p role="alert" className="text-sm text-error-600">{error}</p>}
        <button type="submit" className="btn-primary w-full" disabled={enviando}>{enviando && <Spinner className="h-4 w-4" />}Guardar</button>
      </form>
    </TarjetaAuth>
  );
}
