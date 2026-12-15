// Mensaje de error bajo un campo de formulario
export default function ErrorCampo({ mensaje }) {
  if (!mensaje) return null;
  return (
    <p className="text-sm text-error-600 flex items-center gap-1">
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      {mensaje}
    </p>
  );
}
