export default function Paginacion({ paginacion, onCambiar }) {
  if (!paginacion) return null;
  const { pagina, limite, total } = paginacion;
  const paginas = Math.max(1, Math.ceil((total || 0) / limite));
  if (paginas <= 1) return null;
  return (
    <nav aria-label="Paginación" className="flex items-center justify-between text-sm text-secondary-600">
      <span>Página {pagina} de {paginas} · {total} resultados</span>
      <div className="flex gap-2">
        <button type="button" className="btn-secondary" disabled={pagina <= 1} onClick={() => onCambiar(pagina - 1)}>Anterior</button>
        <button type="button" className="btn-secondary" disabled={pagina >= paginas} onClick={() => onCambiar(pagina + 1)}>Siguiente</button>
      </div>
    </nav>
  );
}
