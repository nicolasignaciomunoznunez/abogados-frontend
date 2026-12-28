// Link que abre el chat del estudio con el mensaje ya escrito (el visitante lo envía).
// Con código de consulta o cotización, el equipo sabe al tiro de qué caso se trata.
export const mensajeWhatsapp = (codigo) => {
  if (!codigo) return 'Hola, vengo de la web y quiero hacer una consulta.';
  const tipo = codigo.startsWith('COT-') ? 'mi cotización' : 'mi consulta';
  return `Hola, les escribo por ${tipo} ${codigo}.`;
};

// Del abogado al cliente: enlace al celular que dejó, o null si no sirve para WhatsApp
// (espejo de celularWhatsapp en utils/validacion.js del backend)
export const enlaceWhatsappCliente = ({ telefono, nombre, codigo }, estudio) => {
  const digitos = String(telefono || '').replace(/\D/g, '');
  const numero = /^9\d{8}$/.test(digitos) ? `56${digitos}` : digitos;
  if (!/^[1-9]\d{9,14}$/.test(numero) || (numero.startsWith('56') && !/^569\d{8}$/.test(numero))) return null;
  const motivo = codigo.startsWith('COT-') ? `la cotización ${codigo} que te enviamos. ¿Te quedó alguna duda?` : `tu consulta ${codigo}.`;
  return `https://wa.me/${numero}?text=${encodeURIComponent(`Hola ${nombre}, te escribo de ${estudio} por ${motivo}`)}`;
};

export const enlaceWhatsapp = (numero, codigo) =>
  `https://wa.me/${numero}?text=${encodeURIComponent(mensajeWhatsapp(codigo))}`;
