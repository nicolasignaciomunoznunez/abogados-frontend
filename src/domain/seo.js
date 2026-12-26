// Título y descripción de las páginas pensadas para Google. Los usan la app (hooks/useSeo)
// y vite.config.js, que genera un HTML propio por página en el build.
export const SEO = {
  '/calculadoras': {
    titulo: 'Calculadoras legales gratis | DJN Abogados',
    descripcion: 'Calcula gratis tu finiquito o la pensión de alimentos en Chile, con los topes y valores vigentes. Sin registro y en un minuto.',
  },
  '/calculadoras/finiquito': {
    titulo: 'Calculadora de finiquito en Chile, gratis | DJN Abogados',
    descripcion: 'Calcula tu finiquito en Chile: años de servicio, mes de aviso y vacaciones proporcionales, con el tope de 90 UF actualizado. Gratis y sin registro.',
  },
  '/calculadoras/pension-de-alimentos': {
    titulo: 'Calculadora de pensión de alimentos en Chile | DJN Abogados',
    descripcion: 'Calcula la pensión de alimentos en Chile: mínimo legal según el sueldo mínimo vigente, máximo del 50% y un monto de referencia para tu caso. Gratis.',
  },
};
