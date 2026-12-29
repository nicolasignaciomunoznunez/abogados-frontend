# abogados-frontend

Web pública y panel del estudio de abogados. React 19 + Vite 7 + Tailwind 3, Zustand, axios y React Router. Consume la API de [`abogados-backend`](https://github.com/nicolasignaciomunoznunez/abogados-backend). Despliegue en Cloudflare Pages, gratis (build `npm run build`, salida `dist`; sin `404.html` sirve la app en cualquier ruta). También funciona en Vercel (`vercel.json`), pero su plan gratis no permite uso comercial.

## Puesta en marcha

```bash
npm install
npm run dev        # http://localhost:5173, /api va por proxy a http://localhost:8080
npm test           # Vitest
npm run lint
npm run build
```

En producción, `VITE_API_URL` apunta a la API de Render (ej: `https://abogados-backend.onrender.com/api`). En la API, la URL de esta web va en `CORS_ORIGINS` (CORS) y en `CLIENT_URL` (links de los correos).

## Pantallas

**Web pública** (`src/pages/sitio`)
- `/` inicio con portada y carrusel de servicios con precio (`components/sitio/Portada.jsx`), el buscador "¿Tienes una duda?" (3 mejores FAQ, "¿Te sirvió?" y "Cotizar este servicio"), 6 áreas destacadas y un ejemplo de cotización.
- `/areas`, `/areas/:slug` (servicios con precio de referencia y FAQ del área), `/equipo`, `/dudas`.
- `/cotizar`: formulario en pasos área → servicio → caso → datos, con adjuntos, consentimiento y campo trampa para bots. Acepta `?servicio=`, `?area=` y `?busqueda=` (desde el buscador).
- `/calculadoras`, `/calculadoras/finiquito`, `/calculadoras/pension-de-alimentos`: cálculo en el navegador (`src/domain/calculadoras.js`, con feriados legales en `fechas.js`) y botón "Cotizar este caso", que llega a `/cotizar` con el resumen escrito. UF, UTM e ingreso mínimo vienen de `GET /publico/indicadores`; `INDICADORES_RESPALDO` se usa si la API no responde.
- `/diagnostico/despido`: 7 preguntas y un resultado con plazo para demandar, monto, precio y documentos. Preguntas y reglas vienen de la API (`docs/diagnostico-despido.md` del backend). Mientras no se publique en Catálogo y ajustes, solo lo ve el equipo y la web no lo enlaza (`InvitacionDiagnostico`). "Enviar mi caso" sigue en `/cotizar` con las respuestas adjuntas.
- `/seguimiento/:codigo?t=`: estado y conversación sin cuenta, con un cuadro para responder o agregar información.
- Botón de WhatsApp: flotante en la web y dentro de `/cotizar`, `/seguimiento` y `/cotizacion`, donde el mensaje ya lleva el código del caso. El número se edita en Catálogo y ajustes; vacío, no aparece.
- `/cotizacion/:codigo?t=`: la cotización del link del correo, con PDF, aprobar (nombre + aceptación) o rechazar (motivo). Una vez aprobada, el primer abono se paga ahí mismo con Webpay (`AbonoCliente`); al volver, `&pago=` indica el resultado.
  Si trae planes, el cliente los compara y elige uno antes de aprobar (`ElegirPlan`).
- `/caso/:codigo?t=`: portal del caso (avances, documentos y próximas fechas) por el link del correo. Con cuenta es `/mi-cuenta/casos/:id`; ambos usan `components/PortalCaso.jsx`.
- `/agendar`: elegir modalidad, abogado (o el primero disponible) y hora, sin cuenta. Con `?consulta=&t=` toma los datos de la consulta. El enlace del menú aparece solo si algún abogado tiene su agenda activa.
- `/reunion/:codigo?t=`: ver, cambiar de hora o cancelar la reunión desde el correo.
- Fotos en `public/img` (autores en `CREDITOS.md`); cada área usa `areas/<slug>.webp` y, si no está en `domain/imagenes.js`, `general.webp`.
  Al agregar un área con foto: también `<slug>-480.webp` (480 px de ancho). Las de la portada (`inicio/`) van en `-1600.avif`, `-movil.avif` (cuadrado central de 900 px), `-1600.webp` y `-800.webp`.

**Cuenta** (`src/pages/cuenta`): ingresar (si la API tiene `CODIGO_INGRESO=si`, al equipo le pide además un código que llega a su correo), registro con código de 6 dígitos, recuperar contraseña y "Mi cuenta" del cliente con sus casos y cotizaciones.

**Panel** (`/panel`, abogado y admin; `src/pages/panel`)
- Bandeja: abiertas, arriba las que tienen un plazo legal a 15 días o menos, luego las sin responder, con tiempo de espera y semáforo; marca las que tienen un mensaje nuevo del cliente y se actualiza sola cada minuto (la lista solo se baja de nuevo si algo cambió).
- Consultas con filtros; detalle con conversación, plantillas en un clic (o `/atajo` + Tab), notas internas, plazo legal (corregir o quitar), respuestas del diagnóstico, estados, descarte, reasignación (admin) y "Crear cotización".
- Asistente con IA (solo si la API trae `iaDisponible`): "Sugerir con IA" rellena la respuesta y "Sugerir cotización con IA" propone un borrador. Muestra qué revisar y el texto exacto que recibió la IA; siempre envía el abogado.
- Cotizaciones por estado; editor con ítems del catálogo, total en vivo, cuotas, forma de pago, vista previa del PDF, enviar, reenviar, copiar link, duplicar, anular e historial. "Ofrecer planes para elegir" cambia el precio único por 2 o 3 planes, cada uno con sus ítems y forma de pago (`PlanesCotizacion`). Editar una enviada pide confirmar porque crea una nueva versión.
- Llamar hoy (`/panel/seguimiento`, con el número en el menú): cotizaciones sin respuesta, con el motivo, llamada o WhatsApp en un clic y "Anotar contacto" (resultado, nota y cuándo volver a llamar). Los días de espera se cambian en Catálogo y ajustes.
- Casos: lista por próxima fecha; detalle para cargar avances, documentos y fechas (visibles o internos, con aviso por correo opcional), estado, tribunal y rol, y el link del cliente (enviar, copiar o cambiar).
- Agenda: reuniones próximas, pasadas y canceladas (cambiar hora, link o cancelar avisa al cliente) y "Mis horarios" (días y horas, modalidades, link de la sala, bloqueos). Admin puede ver y configurar la de todos. Las horas se muestran siempre en hora de Chile.
- Plantillas (propias y compartidas). Solo admin: preguntas frecuentes (con búsquedas sin respuesta), catálogo (servicios, áreas y abogados, equipo, ajustes) y métricas.

Los permisos del frontend son solo de interfaz: la seguridad real está en la API.

## Estructura

- `src/services/api.js`: axios con el token Bearer, aviso de servidor lento (Render dormido) y cierre de sesión ante 401.
- `src/services/estudio.js`: un objeto por recurso de la API.
- `src/domain/`: estados, etiquetas y cálculos espejo del backend (totales, cuotas, validación del formulario, RUT).
- `plugins/paginasSeo.js`: en el build crea un HTML con título y descripción propios por cada página de `src/domain/seo.js`, más `robots.txt` y `sitemap.xml` (dominio: `VITE_SITE_URL` o, en Vercel, el de producción).
- `plugins/cabeceras.js`: en el build agrega a `dist/_headers` las cabeceras de seguridad (Cloudflare Pages). La política de contenido usa `VITE_API_URL`; un servicio externo nuevo (analítica, mapas) hay que sumarlo ahí o el navegador lo bloquea.
- `plugins/conexionApi.js`: en el build agrega al HTML el aviso para conectarse antes a la API.
- `public/fonts`: tipografías servidas desde la propia web (los títulos solo tienen el peso 600). `public/_headers`: cuánto guarda el navegador cada archivo.
- `src/domain/areasIniciales.js`: copia de las áreas para mostrarlas aunque la API esté despertando.
- `src/components/ui/`: piezas copiadas de InfraExpert (Modal, Campo, DialogoConfirmacion...).

## Pendiente

- Nombre del estudio, áreas, servicios y FAQ reales (hoy vienen del seed de ejemplo y se editan en el panel).
- Textos legales: política de datos y condiciones generales de la cotización.
