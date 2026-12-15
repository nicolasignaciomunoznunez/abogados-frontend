// Encabezado de página de la plataforma: título, una línea de contexto y acciones.
// Va sin tarjeta, directo sobre el fondo. La acción principal va última (a la derecha).
export default function EncabezadoPagina({ titulo, descripcion, acciones, children }) {
  return (
    <div className="page-header">
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-secondary-900 truncate">{titulo}</h1>
          {children}
        </div>
        {descripcion && <p className="mt-1 text-sm text-secondary-500">{descripcion}</p>}
      </div>
      {acciones && (
        <div className="flex flex-wrap gap-2 sm:flex-nowrap sm:flex-shrink-0 [&>*]:flex-1 sm:[&>*]:flex-none">
          {acciones}
        </div>
      )}
    </div>
  );
}
