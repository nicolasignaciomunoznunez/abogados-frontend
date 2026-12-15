import { Link } from 'react-router-dom';

export default function NoEncontrada() {
  return (
    <div className="contenedor py-24 text-center">
      <p className="font-heading text-6xl text-primary-200">404</p>
      <h1 className="mt-4 font-heading text-2xl font-semibold text-primary-900">No encontramos esta página</h1>
      <Link to="/" className="btn-primary mt-6">Volver al inicio</Link>
    </div>
  );
}
