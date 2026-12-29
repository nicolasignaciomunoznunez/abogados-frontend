// Pago del primer abono con Webpay Plus

// Qué decirle al cliente cuando vuelve sin haber pagado (?pago=ESTADO)
export const RESULTADOS_PAGO = {
  rechazado: 'Tu banco rechazó el pago y no se hizo ningún cobro. Puedes intentar de nuevo o usar otra tarjeta.',
  anulado: 'El pago no se completó y no se hizo ningún cobro. Puedes intentarlo cuando quieras.',
  expirado: 'Se acabó el tiempo para pagar y no se hizo ningún cobro. Puedes intentar de nuevo.',
};

export const ABONO_PAGADO = { etiqueta: 'Abono pagado', clase: 'whitespace-nowrap bg-success-100 text-success-800' };

// Lo que falta por pagar de una cotización aprobada: cada cuota, o el total si no hay (cuotaNumero null)
export const pagosPendientes = (c, cuotasPagadas) => {
  const partes = c.cuotas.length
    ? c.cuotas.map((q) => ({ cuotaNumero: q.numero, descripcion: q.descripcion || `Cuota ${q.numero}`, monto: q.monto }))
    : [{ cuotaNumero: null, descripcion: 'Total de los honorarios', monto: c.total }];
  return partes.filter((p) => Number(p.monto) > 0 && !cuotasPagadas.some((q) => q.cuotaNumero === p.cuotaNumero));
};

export const TIPOS_PAGO = {
  VD: 'Débito', VP: 'Prepago', VN: 'Crédito', VC: 'Crédito en cuotas', SI: 'Crédito, 3 cuotas sin interés',
  S2: 'Crédito, 2 cuotas sin interés', NC: 'Crédito, cuotas sin interés',
};

// Webpay se abre enviando el token por POST: un link normal no sirve
export const irAWebpay = ({ url, token }) => {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = url;
  const campo = document.createElement('input');
  campo.type = 'hidden';
  campo.name = 'token_ws';
  campo.value = token;
  form.appendChild(campo);
  document.body.appendChild(form);
  form.submit();
};
