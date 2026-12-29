// Un servicio por recurso de la API (como InfraExpert). Devuelven data.
import { api } from './api';

const d = (p) => p.then((r) => r.data);

export const publico = {
  estudio: () => d(api.get('/publico/estudio')),
  indicadores: () => d(api.get('/publico/indicadores')),
  areas: () => d(api.get('/publico/areas')),
  servicios: (area) => d(api.get('/publico/servicios', { params: area ? { area } : {} })),
  equipo: () => d(api.get('/publico/equipo')),
  faq: (area) => d(api.get('/publico/faq', { params: area ? { area } : {} })),
  buscarFaq: (q, area) => d(api.get('/publico/faq/buscar', { params: { q, ...(area ? { area } : {}) } })),
  feedbackFaq: (id, util, busquedaId) => d(api.post(`/publico/faq/${id}/feedback`, { util, busquedaId })),
  preguntasDiagnostico: (tipo) => d(api.get(`/publico/diagnosticos/${tipo}`)),
  diagnosticar: (tipo, respuestas) => d(api.post(`/publico/diagnosticos/${tipo}`, { respuestas })),
  enviarConsulta: (formData) => d(api.post('/publico/consultas', formData, { timeout: 120000 })),
  seguimiento: (codigo, t) => d(api.get(`/publico/consultas/${encodeURIComponent(codigo)}`, { params: { t } })),
  escribirMensaje: (codigo, t, cuerpo) => d(api.post(`/publico/consultas/${encodeURIComponent(codigo)}/mensajes`, { cuerpo }, { params: { t } })),
  cotizacion: (codigo, t) => d(api.get(`/publico/cotizaciones/${encodeURIComponent(codigo)}`, { params: { t } })),
  pdfCotizacionUrl: (codigo, t) => `${api.defaults.baseURL}/publico/cotizaciones/${encodeURIComponent(codigo)}/pdf?t=${encodeURIComponent(t)}`,
  aprobar: (codigo, t, nombre, planId) => d(api.post(`/publico/cotizaciones/${encodeURIComponent(codigo)}/aprobar`, { nombre, aceptaCondiciones: true, planId }, { params: { t } })),
  rechazar: (codigo, t, motivo) => d(api.post(`/publico/cotizaciones/${encodeURIComponent(codigo)}/rechazar`, { motivo }, { params: { t } })),
  pagarAbono: (codigo, t) => d(api.post(`/publico/cotizaciones/${encodeURIComponent(codigo)}/pagar`, null, { params: { t } })),
  caso: (codigo, t) => d(api.get(`/publico/casos/${encodeURIComponent(codigo)}`, { params: { t } })),
  documentoCasoUrl: (codigo, documentoId) => `/publico/casos/${encodeURIComponent(codigo)}/documentos/${documentoId}`,
  abogadosAgenda: () => d(api.get('/publico/agenda/abogados')),
  horasAgenda: (params) => d(api.get('/publico/agenda/horas', { params })),
  agendar: (datos) => d(api.post('/publico/reuniones', datos)),
  reunion: (codigo, t) => d(api.get(`/publico/reuniones/${encodeURIComponent(codigo)}`, { params: { t } })),
  reagendar: (codigo, t, inicio) => d(api.post(`/publico/reuniones/${encodeURIComponent(codigo)}/reagendar`, { inicio }, { params: { t } })),
  cancelarReunion: (codigo, t, motivo) => d(api.post(`/publico/reuniones/${encodeURIComponent(codigo)}/cancelar`, { motivo }, { params: { t } })),
};

export const casos = {
  listar: (params) => d(api.get('/casos', { params })),
  obtener: (id) => d(api.get(`/casos/${id}`)),
  abrir: (cotizacionId) => d(api.post('/casos', { cotizacionId })),
  actualizar: (id, datos) => d(api.put(`/casos/${id}`, datos)),
  enviarLink: (id, renovar = false) => d(api.post(`/casos/${id}/enviar-link`, { renovar })),
  // parte: 'avances' | 'documentos' | 'fechas'. Todas devuelven el caso completo.
  agregarParte: (id, parte, datos) => d(api.post(`/casos/${id}/${parte}`, datos)),
  editarParte: (id, parte, parteId, datos) => d(api.put(`/casos/${id}/${parte}/${parteId}`, datos)),
  eliminarParte: (id, parte, parteId) => d(api.delete(`/casos/${id}/${parte}/${parteId}`)),
  subirDocumentos: (id, formData) => d(api.post(`/casos/${id}/documentos`, formData, { timeout: 120000 })),
  documentoUrl: (id, documentoId) => `/casos/${id}/documentos/${documentoId}`,
};

export const auth = {
  olvide: (email) => d(api.post('/auth/olvide-contraseña', { email })),
  restablecer: (token, password) => d(api.post(`/auth/restablecer-contraseña/${encodeURIComponent(token)}`, { password })),
  reenviarCodigo: (email) => d(api.post('/auth/reenviar-codigo', { email })),
  usuarios: (params) => d(api.get('/auth/usuarios', { params })),
  cambiarRol: (id, nuevoRol) => d(api.put(`/auth/usuarios/${id}/rol`, { nuevoRol })),
};

export const consultas = {
  listar: (params) => d(api.get('/consultas', { params })),
  bandeja: (marca) => d(api.get('/consultas/bandeja', { params: { marca } })),
  obtener: (id) => d(api.get(`/consultas/${id}`)),
  cambiarEstado: (id, estado) => d(api.patch(`/consultas/${id}/estado`, { estado })),
  asignar: (id, abogadoId) => d(api.patch(`/consultas/${id}/asignar`, { abogadoId })),
  fijarPlazo: (id, datos) => d(api.put(`/consultas/${id}/plazo`, datos)),
  quitarPlazo: (id) => d(api.delete(`/consultas/${id}/plazo`)),
  descartar: (id, motivo) => d(api.post(`/consultas/${id}/descartar`, { motivo })),
  enviarMensaje: (id, datos) => d(api.post(`/consultas/${id}/mensajes`, datos)),
  // La IA puede tardar: más espera que el resto de la API
  sugerirRespuesta: (id, indicaciones) => d(api.post(`/consultas/${id}/ia/respuesta`, { indicaciones }, { timeout: 120000 })),
  sugerirCotizacion: (id, { conPlanes = false } = {}) => d(api.post(`/consultas/${id}/ia/cotizacion`, { conPlanes }, { timeout: 120000 })),
  adjuntoUrl: (id, adjuntoId) => `/consultas/${id}/adjuntos/${adjuntoId}`,
};

export const plantillas = {
  listar: (params) => d(api.get('/plantillas', { params })),
  crear: (datos) => d(api.post('/plantillas', datos)),
  actualizar: (id, datos) => d(api.put(`/plantillas/${id}`, datos)),
  eliminar: (id) => d(api.delete(`/plantillas/${id}`)),
  previsualizar: (id, consultaId) => d(api.post(`/plantillas/${id}/previsualizar`, { consultaId })),
};

export const cotizaciones = {
  listar: (params) => d(api.get('/cotizaciones', { params })),
  obtener: (id) => d(api.get(`/cotizaciones/${id}`)),
  crear: (datos) => d(api.post('/cotizaciones', datos)),
  actualizar: (id, datos) => d(api.put(`/cotizaciones/${id}`, datos)),
  agregarItem: (id, item) => d(api.post(`/cotizaciones/${id}/items`, item)),
  actualizarItem: (id, itemId, item) => d(api.put(`/cotizaciones/${id}/items/${itemId}`, item)),
  eliminarItem: (id, itemId) => d(api.delete(`/cotizaciones/${id}/items/${itemId}`)),
  guardarCuotas: (id, cuotas) => d(api.put(`/cotizaciones/${id}/cuotas`, { cuotas })),
  guardarPlanes: (id, planes) => d(api.put(`/cotizaciones/${id}/planes`, { planes })),
  enviar: (id) => d(api.post(`/cotizaciones/${id}/enviar`)),
  reenviar: (id) => d(api.post(`/cotizaciones/${id}/reenviar`)),
  anular: (id, motivo) => d(api.post(`/cotizaciones/${id}/anular`, { motivo })),
  duplicar: (id) => d(api.post(`/cotizaciones/${id}/duplicar`)),
  eventos: (id) => d(api.get(`/cotizaciones/${id}/eventos`)),
  seguimiento: () => d(api.get('/cotizaciones/seguimiento')),
  registrarContacto: (id, datos) => d(api.post(`/cotizaciones/${id}/contactos`, datos)),
  registrarTransferencia: (id, datos) => d(api.post(`/cotizaciones/${id}/transferencias`, datos)),
  quitarTransferencia: (id, transferenciaId) => d(api.delete(`/cotizaciones/${id}/transferencias/${transferenciaId}`)),
  pdfUrl: (id) => `/cotizaciones/${id}/pdf`,
};

// abogadoId solo lo usa admin para ver o editar la agenda de otro
export const agenda = {
  configuracion: (abogadoId) => d(api.get('/agenda/configuracion', { params: { abogadoId } })),
  guardarConfiguracion: (datos, abogadoId) => d(api.put('/agenda/configuracion', datos, { params: { abogadoId } })),
  crearBloqueo: (datos, abogadoId) => d(api.post('/agenda/bloqueos', datos, { params: { abogadoId } })),
  eliminarBloqueo: (id, abogadoId) => d(api.delete(`/agenda/bloqueos/${id}`, { params: { abogadoId } })),
  reuniones: (params) => d(api.get('/agenda/reuniones', { params })),
  horas: (id) => d(api.get(`/agenda/reuniones/${id}/horas`)),
  reagendar: (id, inicio) => d(api.post(`/agenda/reuniones/${id}/reagendar`, { inicio })),
  cancelar: (id, motivo) => d(api.post(`/agenda/reuniones/${id}/cancelar`, { motivo })),
  asistencia: (id, estado) => d(api.post(`/agenda/reuniones/${id}/asistencia`, { estado })),
  cambiarLink: (id, linkVideollamada) => d(api.put(`/agenda/reuniones/${id}/link`, { linkVideollamada })),
};

export const catalogo = {
  areas: () => d(api.get('/catalogo/areas')),
  crearArea: (datos) => d(api.post('/catalogo/areas', datos)),
  actualizarArea: (id, datos) => d(api.put(`/catalogo/areas/${id}`, datos)),
  abogadosArea: (id) => d(api.get(`/catalogo/areas/${id}/abogados`)),
  asignarAbogadosArea: (id, abogados) => d(api.put(`/catalogo/areas/${id}/abogados`, { abogados })),
  servicios: (params) => d(api.get('/catalogo/servicios', { params })),
  crearServicio: (datos) => d(api.post('/catalogo/servicios', datos)),
  actualizarServicio: (id, datos) => d(api.put(`/catalogo/servicios/${id}`, datos)),
  desactivarServicio: (id) => d(api.delete(`/catalogo/servicios/${id}`)),
  faq: (params) => d(api.get('/catalogo/faq', { params })),
  crearFaq: (datos) => d(api.post('/catalogo/faq', datos)),
  actualizarFaq: (id, datos) => d(api.put(`/catalogo/faq/${id}`, datos)),
  eliminarFaq: (id) => d(api.delete(`/catalogo/faq/${id}`)),
  faqSinRespuesta: (dias) => d(api.get('/catalogo/faq/sin-respuesta', { params: { dias } })),
  ajustes: () => d(api.get('/catalogo/ajustes')),
  guardarAjustes: (datos) => d(api.put('/catalogo/ajustes', datos)),
  equipo: () => d(api.get('/catalogo/equipo')),
  actualizarEquipo: (id, datos) => d(api.put(`/catalogo/equipo/${id}`, datos)),
};

export const metricas = {
  resumen: (params) => d(api.get('/metricas', { params })),
};
