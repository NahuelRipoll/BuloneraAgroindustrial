# Auditoría de la tienda · 14 de diciembre de 2026

**Recomendación** — Corregir la aparición de artículos de muestra y las diferencias de precios antes de promocionar la tienda. La consulta por WhatsApp se puede preparar. El pago en línea y la cotización de Correo Argentino continúan pendientes.

Se revisó [la web publicada](https://www.bagroindustrial.com/) en Chromium con pantalla móvil emulada de 390 px y escritorio de 1440 px. Vercel identificó la versión 704e7c5. Se comparó con el trabajo local sin publicar. Los importes están en pesos argentinos. Los precios y las existencias corresponden al momento de la prueba.

## Antes de difundir el enlace

| Hallazgo | Evidencia | Cómo comprobar la corrección |
| --- | --- | --- |
| Si falla el catálogo aparecen artículos de muestra | Al simular una falla de Supabase solo en local, la tienda ofreció cuatro productos de ejemplo. Se pudo agregar BLL-108-CV por $96.000 con ocho unidades aparentes y preparar una consulta. El mismo mecanismo existe en la versión publicada. | Simular la falla en inicio, tienda, búsqueda y ficha. Mostrar un aviso y permitir reintentar sin ofrecer productos de ejemplo. Revisar los datos locales de respaldo en src/lib/supabase-products.ts y sus llamadas. |
| Dos precios iniciales corresponden a medidas agotadas | [Bulón zincado](https://www.bagroindustrial.com/producto/bulon-bsw-1kg2vgp) desde $273, mínimo disponible $291. [Bulón G5](https://www.bagroindustrial.com/producto/bulon-g5-bsw-hexagonal-f4r22e) desde $335, mínimo disponible $593. | Comparar tarjeta, ficha inicial y orden por precio contra la medida disponible más económica. Si ninguna tiene stock, indicarlo desde la tarjeta. |
| Los importes visibles no siempre suman el total | SKU 1210010202511. El mensaje indica 5 × $593 y subtotal $2.964, cuando el cliente calcula $2.965. La base es $592,89. En transferencia muestra $534 por unidad y $2.668 en total porque usa $533,60. | Mostrar los centavos cuando correspondan o acordar una regla de redondeo uniforme. Validar el cálculo en ficha, carrito y WhatsApp sin cambiar los precios guardados. |
| La versión pública sigue mostrando el horario anterior | En la portada figura 15:00–19:30. La tienda muestra una columna a 390 px. Inicio y biblioteca técnica ocupan 442 y 707 px respectivamente. | Publicar los cambios locales cuando estén aprobados y repetir la prueba en el dominio. En local ya se verificaron 15:00–20:00, dos columnas en móvil, tres en escritorio y el ajuste de tablas. |

## Catálogo y navegación

- Los 62 productos publicados figuraban en la tienda, todos con imagen. Se revisaron 63 medidas en tres productos agrupados. No se detectaron precios de venta o transferencia en cero ni códigos repetidos entre los artículos individuales y las medidas. No se comparó contra el inventario físico ni contra el ERP.
- El filtro de stock devolvió 48 productos. Hay 14 agotados. De las cuatro ofertas de portada, el [rotopercutor Bosch 2120987](https://www.bagroindustrial.com/producto/gbh-2-24-d-martillo-rotopercutor-sds-plus-800w-2-7j-2120987) está agotado. La ficha impide agregarlo, pero la tarjeta invita a comprarlo.
- Cinco de diez marcas de portada carecen de productos publicados. Son Dogo, Stanley, Lusqtoff, BTA y Dowen Pagio. Se comprobó el resultado vacío de Dogo. Bahco, Bremen y Salkor aparecen duplicadas en el filtro por diferencias de mayúsculas.
- Las cuatro tarjetas de «Catálogo técnico» son informativas. Conviene enlazarlas si se espera que el cliente las use para buscar por familia.
- La búsqueda encontró el código 00018 y la medida 1203010201078. También se probaron «bahco», «bateria», «UMI» y una búsqueda sin resultados. Los seis rubros devolvieron productos. Limpiar filtros restauró los 62. El orden ascendente respetó los precios mostrados.
- En una carga de la tienda se descargaron 69 imágenes por unos 5,67 MB. La mayor fue la bomba Vasser, de 1,11 MB. En inicio fueron 23 imágenes por 0,98 MB. Todas cargaron. Priorizar miniaturas optimizadas y carga diferida fuera de pantalla. Es una medición puntual, sin simular red móvil lenta.
- En producción /sitemap.xml y /robots.txt devolvieron 404. El mapa del sitio ya existe en la versión local. La ficha probada en producción usa el título genérico. Verificar el dominio y las vistas previas al publicar. La ausencia de robots.txt por sí sola no impide la indexación.

## Carrito, contacto y límites de la prueba

- SKU 00018. Al ingresar una cantidad excesiva se limitó a cuatro. Dos unidades dieron $536.640 y $482.976 por transferencia. Sumar, restar, recargar, quitar y vaciar funcionaron en los casos probados. Se bloqueó una medida agotada. Con diez unidades de la medida 1203010201080 se calcularon $2.910 y $2.620 por transferencia.
- El enlace de WhatsApp contiene cantidad, nombre, precio unitario y totales. En las medidas puede mostrar «2 × 1/2» sin distinguir largo de diámetro. Conviene agregar el SKU y el nombre de cada medida. La consulta individual abre el número sin informar el producto. No se enviaron mensajes por WhatsApp ni se iniciaron pagos.
- Se envió una sola prueba real de contacto el 14/12 a las 10:42 de Argentina, referencia **BA-141226-01**, dirigida según la interfaz a bulonera@bagroindustrial.com. Se comprobó que el formulario vacío es inválido y que el campo antispam quedó vacío en la prueba válida. El servidor devolvió HTTP 200 y la web mostró «Consulta enviada». La ruta publicada exige que Resend acepte el envío para responder así. La casilla de destino no está conectada, por lo que queda pendiente confirmar recepción o revisar el registro de entrega de Resend.
- La ficha aún menciona ingresar un código postal al finalizar. Hoy el pedido se coordina por WhatsApp. Se preservó el flujo de envíos a la espera de las credenciales de Correo Argentino. Mercado Pago continúa deshabilitado en producción.

No se modificaron productos, stock, precios, configuración de Vercel ni código de la aplicación durante esta auditoría.
