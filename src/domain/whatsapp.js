// Link que abre el chat del estudio con el mensaje ya escrito (el visitante lo envía).
// Con código de consulta o cotización, el equipo sabe al tiro de qué caso se trata.
export const mensajeWhatsapp = (codigo) => {
  if (!codigo) return 'Hola, vengo de la web y quiero hacer una consulta.';
  const tipo = codigo.startsWith('COT-') ? 'mi cotización' : 'mi consulta';
  return `Hola, les escribo por ${tipo} ${codigo}.`;
};

export const enlaceWhatsapp = (numero, codigo) =>
  `https://wa.me/${numero}?text=${encodeURIComponent(mensajeWhatsapp(codigo))}`;
