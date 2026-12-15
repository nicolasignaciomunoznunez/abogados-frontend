import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../stores/authStore';
import { auth } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import TarjetaAuth from '../../components/sitio/TarjetaAuth';
import Campo from '../../components/ui/Campo';
import Spinner from '../../components/ui/Spinner';

// Registro de clientes (siempre rol cliente) con código de 6 dígitos por correo
export default function Registro() {
  const { registrar, verificarEmail } = useAuthStore();
  const navegar = useNavigate();
  const [paso, setPaso] = useState('datos');
  const [form, setForm] = useState({ nombre: '', email: '', password: '' });
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const cambiar = (c) => (e) => setForm((f) => ({ ...f, [c]: e.target.value }));

  const crear = async (e) => {
    e.preventDefault();
    setError(null);
    if (form.password.length < 8) return setError('La contraseña debe tener al menos 8 caracteres');
    setEnviando(true);
    try {
      const r = await registrar({ ...form, email: form.email.trim() });
      if (!r.emailEnviado) toast.error('No pudimos enviar el código. Usa "Reenviar código".');
      setPaso('codigo');
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  const verificar = async (e) => {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      await verificarEmail(form.email.trim(), codigo.trim());
      toast.success('Cuenta verificada. Ya puedes ingresar.');
      navegar('/ingresar');
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  const reenviar = async () => {
    try {
      const r = await auth.reenviarCodigo(form.email.trim());
      toast.success(r.message || 'Código reenviado');
    } catch (err) {
      toast.error(mensajeError(err));
    }
  };

  if (paso === 'codigo') {
    return (
      <TarjetaAuth titulo="Revisa tu correo" descripcion={`Te enviamos un código de 6 dígitos a ${form.email}. Vence en 15 minutos.`}>
        <form onSubmit={verificar} className="space-y-4">
          <Campo id="codigo" etiqueta="Código">
            <input id="codigo" inputMode="numeric" autoComplete="one-time-code" maxLength={6} className="input text-center text-2xl tracking-[0.5em]" value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))} />
          </Campo>
          {error && <p role="alert" className="text-sm text-error-600">{error}</p>}
          <button type="submit" className="btn-primary w-full" disabled={enviando || codigo.length !== 6}>{enviando && <Spinner className="h-4 w-4" />}Verificar</button>
        </form>
        <button type="button" className="mt-4 text-sm text-primary-700 hover:underline" onClick={reenviar}>Reenviar código</button>
      </TarjetaAuth>
    );
  }

  return (
    <TarjetaAuth titulo="Crear cuenta" descripcion="Para ver tus consultas y cotizaciones en un solo lugar.">
      <form onSubmit={crear} className="space-y-4">
        <Campo id="nombre" etiqueta="Nombre"><input id="nombre" autoComplete="name" required className="input" value={form.nombre} onChange={cambiar('nombre')} /></Campo>
        <Campo id="email" etiqueta="Email"><input id="email" type="email" autoComplete="email" required className="input" value={form.email} onChange={cambiar('email')} /></Campo>
        <Campo id="password" etiqueta="Contraseña" ayuda="Mínimo 8 caracteres"><input id="password" type="password" autoComplete="new-password" required className="input" value={form.password} onChange={cambiar('password')} /></Campo>
        {error && <p role="alert" className="text-sm text-error-600">{error}</p>}
        <button type="submit" className="btn-primary w-full" disabled={enviando}>{enviando && <Spinner className="h-4 w-4" />}Crear cuenta</button>
      </form>
      <p className="mt-6 text-sm">¿Ya tienes cuenta? <Link to="/ingresar" className="text-primary-700 hover:underline">Ingresar</Link></p>
    </TarjetaAuth>
  );
}
