export default function TarjetaAuth({ titulo, descripcion, children }) {
  return (
    <div className="contenedor flex justify-center py-16">
      <div className="card w-full max-w-md p-6 sm:p-8">
        <h1 className="font-heading text-2xl font-semibold text-primary-900">{titulo}</h1>
        {descripcion && <p className="mt-1 text-sm text-secondary-600">{descripcion}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
