# Integración de Correo Argentino PAQ.AR

**Estado** — Plan pendiente de acceso a la API. La integración permanecerá deshabilitada hasta validar las credenciales, las tarifas y el circuito completo de pagos y envíos.

## Primera etapa · Productos pagados y envío a coordinar

El cliente elige retiro gratuito o envío a coordinar. Paga únicamente los productos. El transporte y su costo se acuerdan por WhatsApp después del pago, con Andreani o Correo Argentino. El cliente abona el flete aparte. El negocio cuenta con retiro de paquetes de ambas empresas.

### Transferencias

- El cliente ingresa nombre y WhatsApp. Al confirmar, el servidor verifica los precios de transferencia y reserva las unidades disponibles en una sola transacción. El carrito por sí solo no reserva stock.
- El comprobante muestra el número de pedido, cuenta bancaria, importe y vencimiento. Se conserva en la pestaña durante la sesión hasta cerrarlo. El cliente puede consultar el estado y enviar el comprobante. El último pedido reemplaza al anterior en la pestaña.
- El panel de pedidos permite verificar manualmente la acreditación, extender la reserva 24 horas hábiles o cancelar. Confirmar únicamente tras verificar el banco. Si el pago llegó tarde, revisar disponibilidad y conciliar manualmente antes de volver a vender.
- El stock del catálogo representa unidades disponibles. Las unidades se restan al reservar y se reintegran por cancelación o vencimiento. La confirmación de pago no descuenta nuevamente ni caduca por demoras de entrega.
- Tras acreditar el pago, coordinar por WhatsApp, iniciar preparación y marcar retiro listo o despacho con seguimiento opcional. Finalmente marcar la entrega.
- Se admite una reserva pendiente por teléfono. Antes de habilitar públicamente, configurar límites de solicitudes en el proveedor de alojamiento y revisar el riesgo de reservas con números sin verificar. No sobrescribir stock ni borrar variantes con reservas pendientes.

### Activación

1. Probar la migración `202612170001_transfer_orders.sql` en una base de prueba con pg_cron. Verificar que la tarea `expire-transfers` se ejecute cada minuto y monitorear errores de liberación.
2. Configurar `APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY`. La cuenta se registra una sola vez en `transfer_settings` desde el panel de pedidos o la base de datos. La variable opcional `TRANSFER_ACCOUNT` tiene prioridad. Mantener la clave de servicio solo en el servidor.
3. Habilitar `NEXT_PUBLIC_TRANSFERS_ENABLED=true` al compilar y ejecutar. Cargar los feriados en /admin/pedidos antes de recibir compras. Los cambios del calendario aplican a las reservas futuras.
4. Probar con un producto controlado la reserva, cancelación, vencimiento, acreditación y entrega. Mantener Mercado Pago en pruebas. Su preferencia vence a los 30 minutos, sin afectar inventario real. Para producción aún falta integrar la reserva y conciliación de stock de ese medio.

### Calendario de reservas

Computar las 24 horas hábiles sumando únicamente tiempo de atención del local, en la zona horaria de Argentina (`America/Argentina/Mendoza`). Durante el cierre del mediodía y fuera de horario, pausar el cómputo hasta la próxima apertura. Si el pedido se confirma fuera de horario, reservar el stock de inmediato y comenzar a contar en la próxima apertura.

| Día | Horario de atención |
| --- | --- |
| Lunes a viernes | 08:00 a 13:00 y 15:00 a 20:00 |
| Sábados | 08:00 a 13:00 |
| Domingos | Cerrado |
| Feriados | Habitualmente medio día. Se propone de 08:00 a 13:00, con posibilidad de ajustar el horario o marcar cierre por fecha desde el panel. |

El horario especial de una fecha reemplaza al habitual. Mantener los domingos cerrados salvo apertura expresa. El calendario aplica a transferencias pendientes y sus prórrogas.

**Ejemplo sin feriados.** Un pedido confirmado el viernes a las 18:00 vence el martes a las 17:00 si sigue pendiente de acreditación. Se cuentan 2 horas el viernes, 5 el sábado, 10 el lunes y 7 el martes.

Probar reservas simultáneas sobre la última unidad, fines de semana, feriados, prórroga, cancelación, vencimiento y pago concurrente con la liberación.

Las secciones siguientes describen la futura integración automática con PAQ.AR.

## 1. Experiencia del cliente

Incorporar un calculador por código postal en la ficha de producto y en el carrito. La ficha cotizará el producto seleccionado y el carrito cotizará el pedido completo. Mostrar los plazos de entrega cuando estén disponibles.

| Modalidad | Costo |
| --- | --- |
| Retiro en el local | Gratis |
| Correo Argentino a sucursal | Tarifa de la API para la sucursal elegida |
| Correo Argentino a domicilio | Tarifa de la API para el destino indicado |

Ofrecer únicamente las modalidades habilitadas para la cuenta y el destino. Permitir elegir una sucursal disponible o completar el domicilio de entrega y solicitar los datos del destinatario antes del pago.

Ejemplo ilustrativo del carrito con importes en pesos argentinos

| Concepto | Importe |
| --- | ---: |
| Productos | $85.000 |
| Envío a domicilio | $9.500 |
| **Total a pagar con Mercado Pago** | **$94.500** |

## 2. Preparación del catálogo

Agregar una sección de logística al administrador con carga individual y masiva por Excel. Identificar cada producto o variante por SKU.

- Peso en gramos.
- Largo, ancho y alto en centímetros.
- Habilitación para envíos.
- Necesidad de embalaje individual.

Configurar los embalajes disponibles y calcular el peso y las dimensiones de los bultos considerando cantidades, peso del embalaje y artículos que deben viajar por separado. Contemplar herramientas voluminosas, artículos pesados y pedidos con muchas unidades.

Si faltan datos, el paquete excede los límites o no se puede cotizar el pedido completo, explicar el motivo y deshabilitar la compra con envío automático. Mantener disponible el retiro en el local.

## 3. Integración con PAQ.AR y Mercado Pago

Conectar con Correo Argentino exclusivamente desde el servidor. Mantener las credenciales fuera del navegador y del repositorio.

1. Calcular los bultos a partir del catálogo y las cantidades del carrito.
2. Consultar las tarifas de Correo para el origen y destino. Recalcular al cambiar productos, cantidades, destino o modalidad.
3. Mostrar el desglose y el total definitivo al cliente.
4. Validar nuevamente productos y tarifa en el servidor antes de iniciar el pago. Si el importe cambia, pedir al cliente que acepte el nuevo total.
5. Guardar en Supabase los importes de productos y envío por separado, junto con la modalidad, el destinatario, el destino y los bultos. Cobrar la suma en una sola operación de Mercado Pago.
6. Tras verificar la acreditación en el servidor, registrar automáticamente el envío en MiCorreo si la cuenta lo permite. Evitar duplicados ante notificaciones repetidas y reintentos.
7. Guardar el identificador postal y el seguimiento cuando estén disponibles. Si falla el alta, conservar el pedido pagado con una incidencia. Verificar si Correo ya lo registró antes de reintentar.

El negocio confirmará en el panel la entrega física del paquete al Correo. La generación de rótulos, el pago del servicio postal y la actualización automática del seguimiento dependerán de las operaciones habilitadas para la cuenta.

## 4. Panel de administración

Incorporar la sección **Pedidos y envíos**. Mostrar productos, destinatario, domicilio o sucursal, costo del envío, identificador postal y número de seguimiento.

| Estado | Acción del negocio |
| --- | --- |
| Pendiente de pago | Esperar la acreditación |
| Pagado | Verificar el registro del envío |
| En preparación | Preparar y embalar |
| Listo para despachar | Obtener e imprimir el rótulo |
| Despachado | Confirmar la entrega al Correo |
| En tránsito | Consultar el seguimiento |
| Entregado | Finalizar el pedido |
| Con incidencia | Revisar el error y reintentar cuando corresponda |

## 5. Pruebas y habilitación

- Verificar la cotización por código postal, la selección de sucursal, el envío a domicilio y el retiro gratuito.
- Probar carritos con varios productos, variantes, cantidades y embalajes individuales.
- Comprobar el bloqueo del envío ante medidas o pesos faltantes, exceso de límites y caídas de la API. Nunca interpretar una cotización fallida como envío gratuito.
- Simular cambios de tarifa y verificar que el importe aceptado coincida con el cobrado y el registrado.
- Probar pagos pendientes, rechazados y aprobados. Solo un pago acreditado debe generar el alta postal, incluso si se repite la notificación.
- Simular un fallo de registro postal después del cobro y recuperar el pedido sin duplicar el envío ni el pago.
- Separar los entornos de prueba y producción para que un pago de prueba nunca genere un envío real.

## 6. Pendientes

- [ ] Solicitar las credenciales y los manuales técnicos correspondientes a la cuenta mediante el [formulario oficial de PAQ.AR](https://www.correoargentino.com.ar/MiCorreo/public/paq-ar). Consultar las [preguntas frecuentes de MiCorreo](https://www.correoargentino.com.ar/MiCorreo/public/faqs).
- [ ] Confirmar las operaciones habilitadas, modalidades, límites de bultos y condiciones de las tarifas.
- [ ] Confirmar el domicilio y código postal de origen.
- [ ] Definir los embalajes disponibles y cargar pesos y medidas por SKU.
- [ ] Validar Mercado Pago en producción antes del lanzamiento.
- [ ] Completar las pruebas integrales antes de habilitar PAQ.AR.
