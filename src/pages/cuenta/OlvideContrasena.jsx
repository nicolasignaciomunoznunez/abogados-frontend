import { useState } from 'react';
import { Link } from 'react-router-dom';
import { auth } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import TarjetaAuth from '../../components/sitio/TarjetaAuth';
import Campo from '../../components/ui/Campo';
import Spinner from '../../components/ui/Spinner';

export default function OlvideContrasena() {
  const [email, setEmail] = useState('');
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      await auth.olvide(email.trim());
      setEnviado(true);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <TarjetaAuth titulo="Recuperar contraseña">
      {enviado ? (
        <p className="text-sm text-secondary-700">Si el email está registrado, te llegará un link para crear una nueva contraseña. Revisa también spam.</p>
      ) : (
        <form onSubmit={enviar} className="space-y-4">
          <Campo id="email" etiqueta="Email"><input id="email" type="email" required autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></Campo>
          {error && <p role="alert" className="text-sm text-error-600">{error}</p>}
          <button type="submit" className="btn-primary w-full" disabled={enviando}>{enviando && <Spinner className="h-4 w-4" />}Enviar link</button>
        </form>
      )}
      <Link to="/ingresar" className="mt-6 inline-block text-sm text-primary-700 hover:underline">← Volver a ingresar</Link>
    </TarjetaAuth>
  );
}
