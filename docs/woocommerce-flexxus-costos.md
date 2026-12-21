# WooCommerce como puente entre Flexxus y Bulonera Agroindustrial

Estudio de viabilidad y costos · 18 de diciembre de 2026 · Argentina · Valores de referencia en pesos argentinos salvo indicación de USD. Complementa el [plan de integración con Flexxus](integracion-flexxus-erp.md).

## 1. Decisión recomendada

Pedir dos cotizaciones y una demostración antes de gastar. La tienda es propia, usa Next.js, Supabase y Mercado Pago, y ya tiene administración y transferencias. Flexxus está alojado por el proveedor, versión observada `4_04.03.009.0052.01`, sin conector contratado. La respuesta comercial sobre webs a medida deja abierta la compatibilidad de una instalación real de WooCommerce operada desde nuestra web.

**El costo visible de entrada para una prueba de un mes es ARS 7.900 de alojamiento si Flexxus presta un conector de prueba.** Con el complemento comercial de Wanderlust comprado para ese mes, el desembolso publicado subiría a ARS 257.900. Ambos importes excluyen los cargos de Flexxus, la implementación propia y el mantenimiento. Para probar la API de WooCommerce aislada se puede usar un entorno local sin pagar hosting. Esa prueba no valida el ERP.

Orden de preferencia:

1. Si Flexxus habilita una API documentada para el negocio con reservas y confirmación, cotizar también la conexión directa. Podría evitar WordPress, el plugin y una copia adicional de los datos.
2. Si solo admite conectores específicos, probar el integrador oficial de WooCommerce con pedidos creados desde nuestra web. Preferirlo si cumple las pruebas y su costo total es competitivo.
3. Si la API es accesible, pero el integrador oficial no cubre el circuito, considerar Wanderlust tras verificar la compatibilidad. No comprar ambos conectores para la misma operación.

**Condición excluyente para compartir la última unidad**. El ERP debe aceptar y hacer respetar una reserva antes del cobro y devolver una confirmación que la web pueda comprobar. Si exige pagar primero, el conector puede servir para automatizar la carga posterior de pedidos, pero queda riesgo de sobreventa. En ese caso evaluar un depósito exclusivo o confirmación manual antes de cobrar y volver a calcular el beneficio.

## 2. Qué está comprobado y qué queda por validar

| Alternativa | Evidencia pública | Pendiente para nuestra cuenta |
|---|---|---|
| [Conector oficial Flexxus para WooCommerce](https://flexxus.com.ar/integraciones-woocommerce/) | Permite elegir depósitos, disponible o real, vincular variantes y generar notas de pedido. | Sin tarifa publicada en la ficha consultada. Solicitar alta, abono, compatibilidad en nube, frecuencia, tratamiento de pedidos REST, cancelaciones y estados que activan la reserva. |
| [WooCommerce Flexxus de Wanderlust Codes](https://shop.wanderlust-webdesign.com/shop/woocommerce-flexxus/) | El proveedor publica sincronización de artículos, precios, stock y pedidos mediante la API de Flexxus. | Confirmar quién entrega las credenciales, si hay que pagar un módulo ERP, qué direcciones sincroniza, qué comprobante genera y si admite pedidos externos pendientes. La compra del plugin por sí sola no acredita acceso al ERP. |
| [WooCommerce](https://woocommerce.com/pricing/) | Núcleo gratuito, sin canon de plataforma ni participación de WooCommerce sobre ventas. | Alojamiento, mantenimiento, integración y servicios externos se presupuestan aparte. Seguimos cobrando con los medios actuales. |

No se ha probado ninguna opción contra la cuenta real ni contratado servicios. Las cifras son precios públicos consultados, sujetos a vigencia, renovación, impuestos y condiciones del proveedor.

## 3. Precios y desembolso

### Alojamiento para WordPress y WooCommerce

Usar un subdominio del dominio existente, por ejemplo `puente.bagroindustrial.com`, con HTTPS. El presupuesto supone que podemos administrarlo sin registrar otro dominio. La web pública sigue en Vercel. No se necesita plantilla comercial, constructor visual ni segundo checkout.

| Proveedor y plan | Pago mensual independiente | Pago anticipado publicado | Observaciones |
|---|---:|---:|---|
| [DonWeb WooCommerce Personal](https://donweb.com/es-ar/hosting-woocommerce) | $7.900 | $58.800 por 12 meses, equivale a $4.900/mes | IVA incluido. SSL y respaldo semanal. Referencia para piloto, sujeto a capacidad. |
| [DonWeb WooCommerce Emprendedor](https://donweb.com/es-ar/hosting-woocommerce) | $10.900 | $64.800 por 12 meses, equivale a $5.400/mes | IVA incluido. Son $6.000 más por año. Verificar recursos para tareas automáticas antes de elegirlo. |
| [Hostinger Unlimited](https://www.hostinger.com/ar/woocommerce-hosting) | No se verificó una tarifa mensual sin compromiso | $259.152 por 48 meses, equivale a $5.399/mes | Publica renovación a $21.999/mes por el mismo plazo. Verificar impuestos. Evitar comprometer cuatro años para validar un conector. |
| [WNPower Starter](https://www.wnpower.com/hosting-woocommerce/) | $32.145/mes promocional, precio de referencia $64.290 | Confirmar duración de la promoción | Sin IVA. Publica 2 núcleos, 2 GB de RAM y respaldo diario. |

El precio anual es un desembolso adelantado. Reconfirmar las ofertas y el precio del segundo año. Elegir por capacidad probada con el catálogo web, no por el número de visitantes. Preguntar por límites de CPU, memoria PHP, procesos simultáneos, frecuencia mínima de tareas, llamadas REST, IP fija si Flexxus la exige, conexiones salientes, restauración y entorno de ensayo. Una oferta barata que impida ejecutar la sincronización a tiempo queda descartada.

### Conectores y soporte

- **Oficial**. Pedir a Flexxus un total inicial y otro mensual con IVA, indicando si incluye API, configuración de depósitos, capacitación, soporte, actualizaciones, usuarios técnicos y pruebas. Preguntar por límites de pedidos, comisión, permanencia e indexación. No hay base pública suficiente para asignar un importe.
- **Wanderlust**. [Ficha](https://shop.wanderlust-webdesign.com/shop/woocommerce-flexxus/) de $250.000 por única vez para un sitio, instalación y 30 días de soporte. Las [condiciones generales](https://shop.wanderlust-webdesign.com/contacto/) confirman moneda argentina, actualizaciones gratuitas durante 12 meses y soporte posterior de USD 50/h al cambio oficial. Reuniones y urgencias figuran a USD 90/h. Pedir precio final con impuestos, costo de actualizaciones desde el mes 13 y permiso para trasladar la licencia de ensayo a producción. La devolución está limitada a fallas respecto de lo publicado.
- La instalación del plugin no cubre por sí sola el desarrollo de nuestra conexión Next.js ↔ WooCommerce. Tampoco asumir que el plugin elimina un abono de Flexxus. Si hay un módulo obligatorio en ambos caminos, computarlo una sola vez en cada propuesta.

### Presupuesto comparable a doce meses

Base de cálculo: DonWeb Personal anual, sin aumentos durante el período. Las siguientes cifras son **subtotales** de alojamiento y conector. Se presupone el mismo alcance funcional para poder comparar.

| Escenario | Desembolso inicial conocido | Subtotal de 12 meses antes de trabajo propio |
|---|---:|---:|
| Oficial | $58.800 de hosting más alta y primer abono | $58.800 + alta oficial + 12 × abono oficial |
| Wanderlust | $308.800 de hosting y plugin | $308.800 + alta de API + 12 × abono de API + soporte adicional |
| Wanderlust con hosting mes a mes | $257.900 de primer mes y plugin | $344.800 + alta de API + 12 × abono de API + soporte adicional |

**Umbral para negociar**. Con iguales gastos de alta, soporte y desarrollo, el plugin de $250.000 equivale a $20.833,33 mensuales durante el primer año. Si la diferencia entre el abono oficial y el de API para Wanderlust es menor a esa cifra, el oficial cuesta menos el primer año. A 24 meses el umbral baja a $10.416,67/mes solo si no hay gastos diferenciales de renovación ni actualizaciones. Comparar también calidad y tiempo de respuesta.

| Diferencia mensual oficial menos API externa | Diferencia acumulada a 12 meses | Opción de menor costo, en igualdad de otras condiciones |
|---:|---:|---|
| $10.000 | $120.000 | Oficial por $130.000 |
| $25.000 | $300.000 | Wanderlust por $50.000 |
| $50.000 | $600.000 | Wanderlust por $350.000 |

Son simulaciones, no tarifas de Flexxus. Con un costo inicial oficial adicional de $100.000 y alta de API sin cargo, por ejemplo, el umbral del primer año baja a $12.500 mensuales.

### Desarrollo, mantenimiento y retorno

Estimación interna preliminar para un depósito, una tienda, dos medios de pago y un conector funcional y documentado. No es una cotización. Si el proveedor no ofrece confirmación de reserva, detener el piloto y revisar alcance antes de invertir más horas.

| Trabajo | Horas estimadas |
|---|---:|
| Instalación aislada, compatibilidad y prueba de un pedido con reserva | 6–12 |
| Mapeo de códigos, medidas, actualización incremental y conciliación | 12–24 |
| Checkout, pagos, vencimientos, cancelación, reintentos y control de duplicados | 20–40 |
| Panel de incidencias, pruebas simultáneas, monitoreo y puesta en marcha | 12–24 |
| **Total inicial** | **50–100** |
| Operación mensual ordinaria, sin incidentes graves | 2–4 al mes |

Para calcular el costo total del primer año sumar al subtotal de cada vía entre **74 y 148 horas** por la tarifa interna o contratada, más incrementos de Vercel/Supabase, monitoreo, copias y servicios extraordinarios. Usar precios finales comparables. Si se desarrolla internamente, separar el tiempo propio del dinero que sale de caja.

Ejemplo ilustrativo con una hora valorada en $15.000 y hosting anual: el trabajo del primer año representa $1.110.000–$2.220.000. Con plugin y alojamiento serían $1.418.800–$2.528.800 antes de API, soporte externo y demás adicionales. Con el oficial serían $1.168.800–$2.278.800 más alta, abono y adicionales. No se atribuye esa tarifa al proveedor.

Para determinar cuánto conviene pagar, medir durante una semana los minutos dedicados a actualizar stock y volver a cargar pedidos. Multiplicar las horas mensuales ahorradas por su valor y sumar el costo evitable de errores documentados. Restar mantenimiento, hosting y la inversión inicial repartida en el plazo deseado. El saldo es el tope mensual que tendría sentido destinar al conector. Si es negativo, el proyecto no se recupera en ese plazo con ese volumen de trabajo.

## 4. Cómo utilizar WooCommerce sin reemplazar la tienda

```text
Venta en caja → Flexxus → conector → WooCommerce → Next.js → Supabase → tienda
Compra web → Next.js → pedido pendiente en WooCommerce → conector → Flexxus
Confirmación de reserva ERP → integración → checkout actual → pago verificado
Pago verificado → actualizar el mismo pedido → confirmar en ERP → conciliar
```

Las flechas indican el circuito a probar. En particular, el regreso de la confirmación desde Flexxus no está demostrado.

1. **Instancia separada.** Instalar WordPress y WooCommerce con HTTPS, restringir administración, escaparate público, pedidos públicos y correos duplicados. Mantener las rutas autenticadas que requieren la web y el proveedor. Desactivar compras sin stock. No instalar otra pasarela ni enviar otro cobro. Configurar copias y comprobar restauración.
2. **Acceso.** Usar claves distintas por integración, con privilegios mínimos y secretos solo en servidor. Seguir la [autenticación REST de WooCommerce](https://developer.woocommerce.com/docs/apis/rest-api/authentication/). Si un proveedor instala el plugin, dar acceso temporal al ensayo y retirarlo después. No compartir credenciales de caja.
3. **Productos.** Identificar un artículo simple y dos medidas. Mapear código Flexxus como texto, depósito, ID Supabase, ID de producto WooCommerce y, cuando corresponda, ID de variación. Conservar ceros iniciales. Verificar [productos](https://developer.woocommerce.com/docs/apis/rest-api/v3/products/) y [variaciones](https://developer.woocommerce.com/docs/apis/rest-api/v3/product-variations/) por separado. Una cantidad nula no equivale a cero. Desactivar cualquier sobrescritura de precios y fotos de la web en la primera etapa.
4. **Stock.** Elegir disponible del depósito compartido. Recibir [webhooks firmados](https://woocommerce.com/document/webhooks/) de cambios, validar la firma sobre el cuerpo original, encolar y releer la cantidad. Confirmar si el conector dispara eventos al modificar variantes. Complementar con consultas programadas y conciliación nocturna. Como no habrá visitantes, no depender del [WP-Cron activado por visitas](https://developer.wordpress.org/plugins/cron/). Exigir un programador efectivo y medir la antigüedad de la última lectura del ERP.
5. **Pedidos.** Desde Next.js crear con `POST /wp-json/wc/v3/orders` un pedido pendiente con referencia web única, renglones, cantidades, importes ya validados y datos requeridos. Exigir confirmación correlacionada desde Flexxus antes de entregar datos bancarios o abrir Mercado Pago. Al cobrar, actualizar el mismo pedido. La [API de pedidos](https://developer.woocommerce.com/docs/apis/rest-api/v3/orders/) advierte que `set_paid=true` reduce stock. Probar la transición con el conector y evitar descuentos adicionales en Supabase o movimientos duplicados en el ERP.
6. **Incidentes.** Registrar los tres identificadores y recuperar el pedido existente antes de repetir una solicitud incierta. Si el ERP deja de responder, bloquear nuevas reservas afectadas aunque WordPress siga funcionando. Si el pago ya fue recibido, conservar la venta pendiente de conciliación y avisar al administrador. Probar liberación por cancelación y vencimiento, extensión de transferencias, pago tardío y devolución parcial.

## 5. Piloto y criterio de compra

**Primero, sin contratar**. Pedir una demostración en el entorno de ensayo del proveedor. Validar localmente la creación REST y los datos que necesita el adaptador. Usar datos ficticios. Si hace falta alojamiento externo, contratar inicialmente un solo mes después de validar requisitos.

| Prueba | Resultado necesario |
|---|---|
| Caja vende 3 de 10 y luego entra mercadería | La web muestra 7 y luego el nuevo saldo. Medir extremo a extremo. Objetivo inicial de 95 % de cambios visibles en menos de 60 segundos. |
| Dos canales compiten por la última unidad | Solo uno logra reservar. El otro recibe rechazo antes del pago, incluso con la pantalla desactualizada. |
| Web reserva 2 de 7, paga o cancela | Quedan 5 al reservar, 5 al pagar o 7 al cancelar, sin otros movimientos. Una nota de pedido y un único registro de cobro. |
| Pedido por REST con dos medidas y una sin stock | Rechazo completo o liberación verificable de todas las líneas. Ningún cobro. |
| Caída del conector con WooCommerce activo | La web detecta falta de confirmación ERP. Al reintentar no se duplica el comprobante. |
| Precio web distinto al del ERP, transferencia u oferta | Flexxus registra los renglones, total y medio acordados. No se genera otro cobro ni otra factura. |

Descartar para stock compartido cualquier propuesta que no permita probar el pedido pendiente, el bloqueo en caja y la confirmación al sitio. Para un piloto real empezar con 20 códigos y supervisión de caja según el plan general.

### Mensaje para Flexxus

> Somos clientes en la nube, versión 4_04.03.009.0052.01. Queremos cotizar su conector oficial para una instalación real de WooCommerce con escaparate propio externo y pagos ya gestionados por nuestra web. ¿Importan pedidos pendientes creados por la API REST de WooCommerce? ¿Qué estado genera la nota, cuándo bloquea unidades en mostrador y cómo recibimos el número de reserva o rechazo antes de cobrar? ¿Cómo se libera al vencer? ¿Pueden demostrarlo con una unidad? Indiquen alta, abono final mensual, ajustes, límites, permanencia, soporte y prueba. Por separado, ¿cuánto cuesta habilitar la API para un integrador externo y qué operaciones permite?

### Mensaje para Wanderlust

> Tenemos Flexxus en la nube sin API ni conector contratado. ¿Su plugin funciona en nuestra versión 4_04.03.009.0052.01? ¿Qué acceso exacto debemos pedir y pagar a Flexxus? ¿Pueden demostrar stock disponible por variante y reserva en caja de un pedido pendiente creado por REST, con respuesta de aceptación o rechazo antes de cobrar? Necesitamos saber cómo manejan cancelación, reintentos, pagos externos y stock ya descontado. ¿Los $250.000 son finales? ¿Cuánto cuestan las actualizaciones desde el segundo año? ¿Podemos probar antes de comprar y trasladar la licencia a producción?

Guardar ambas respuestas y el resultado de las pruebas junto al presupuesto. No enviar contraseñas, datos reales de clientes ni claves de conexión para pedir una cotización.
