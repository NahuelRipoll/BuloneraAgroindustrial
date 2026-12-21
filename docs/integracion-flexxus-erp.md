# Integración de Flexxus ERP con la tienda de Bulonera Agroindustrial

Investigación y plan técnico · 18 de diciembre de 2026 · Propuesta pendiente de validación con Flexxus. No hay una conexión activa por este documento.

[Estudio de WooCommerce y costos](woocommerce-flexxus-costos.md) · Alternativas, costos de alojamiento y conectores, piloto y consultas para cotizar.

## 1. Qué conviene contratar y comprobar

**Recomendación**. Mantener la tienda actual y usar Flexxus como autoridad sobre las unidades disponibles para vender. El mostrador sigue trabajando en Flexxus. La web consulta existencias y registra cada compra en el ERP con una referencia única. Supabase conserva una copia para mostrar el catálogo y el historial de los pedidos web.

La condición decisiva es que **Flexxus pueda reservar la última unidad para un canal y rechazar al otro en la misma operación**, incluso si ambos venden al mismo tiempo. El mostrador debe respetar las reservas y no permitir saltear ese control. Ni una consulta antes del pago ni una sincronización periódica garantizan esto por sí solas.

| Evidencia pública de Flexxus | Qué aporta al proyecto |
|---|---|
| [Módulos del ERP](https://flexxus.com.ar/modulos/) y [catálogo de integraciones](https://flexxus.com.ar/integraciones/) | Flexxus anuncia API de integraciones y evalúa desarrollos a medida. La cobertura depende de la herramienta contratada y su configuración. |
| [Integración con Tiendanube](https://flexxus.com.ar/integraciones-tienda-nube/) | Antecedente concreto de notas de pedido automáticas, selección de depósitos y listas, y distinción entre existencias físicas y disponibles tras reservas. Es un conector específico. |
| [Gestión de stock](https://flexxus.com.ar/gestion-de-stock/) | Contempla movimientos entre depósitos. Hay que capturar también ingresos, ajustes y traslados, además de ventas. |

No encontré en esas fuentes el contrato técnico de una API para nuestra instalación y tienda propia. Faltan confirmar licencia, versión, costo, acceso, límites, eventos, garantías de reserva y comprobantes. No comprar un conector para otra plataforma suponiendo que servirá en Next.js. No escribir directamente en las tablas internas del ERP.

### Situación confirmada por el negocio

- Contrato en la nube, servidor alojado por Flexxus. No hay conectores contratados ni se ofreció uno específico. El usuario accede a configuración, pero se desconoce el alcance de su perfil.
- Las [preguntas frecuentes de Flexxus](https://flexxus.com.ar/preguntas-frecuentes/) describen el alojamiento y los respaldos de la modalidad nube. No acreditan acceso programático para esta cuenta. Un menú ausente puede deberse al perfil, la licencia o la versión.
- Las capturas del 18/12/2026 muestran Flexxus `4_04.03.009.0052.01` por Escritorio remoto. «Acerca del sistema» indica última actualización del 30/04/2025 y ofrece «Visor de Licencias». En «Configuraciones» no se ve un apartado de API o conectores. «Ventas → Pedido» está visible, pero no demuestra importación automática ni reserva de existencias.
- El visor muestra ocho módulos, entre ellos Ventas + Stock y Gestor de Alertas. Cada uno indica dos licencias adquiridas y una disponible al momento de la captura. No figura un conector ni una API en la lista visible. Confirmar con soporte si el acceso de integración se licencia por separado.
- En «Ventas → Pedido» aparecen Planilla de Notas de Pedido (F7), pendientes, salida y anulación. No aparece una importación en ese desplegable. Verificar con soporte si la nota compromete stock y si puede crearse por una interfaz externa.
- En «Stock» aparecen Listado General, Listado por Depósito e Histórico de Artículos. Priorizar Listado por Depósito para verificar código, disponible, comprometido, ceros y exportación. Comparar un artículo con un pedido pendiente existente sin generar movimientos de prueba en producción.
- El [Gestor de Alertas](https://flexxus.com.ar/modulos/gestor-de-alertas/) permite avisos por eventos como stock bajo. No está confirmado que esta versión exporte cantidades por cada movimiento ni que envíe datos a una web. No usar una alerta de mínimo como registro de movimientos.
- No cambiar permisos ni activar módulos. Si se comparten capturas, ocultar empresa, usuarios, claves de conexión, identificadores y datos de clientes.
- Prioridad de evaluación: acceso documentado para un desarrollo propio o integrador autorizado en la nube. Si solo permiten conectores cerrados, pedir una demo de WooCommerce antes de contratar hosting o licencias. Si solo ofrecen archivos, automatizar lectura como alcance parcial, pendiente de confirmar que haya exportación programada.

### Consulta lista para enviar a soporte o al implementador de Flexxus

> Tenemos Flexxus en el mostrador y una tienda propia en Next.js, Vercel y Supabase. Queremos vender las mismas unidades en ambos canales. ¿Qué módulo y versión necesitamos para integrar una web a medida? ¿Pueden cotizar puesta en marcha, abono y soporte, y facilitarnos documentación, ambiente de prueba y ejemplos anonimizados?
>
> 1. En nuestra suscripción en la nube, ¿qué edición, versión y módulos están habilitados y qué perfil puede consultarlos? ¿Cómo se autentica un servicio externo? ¿Qué permisos, conectividad, límites de consultas y paginación exige?
> 2. ¿Cómo leemos por código y depósito el stock disponible descontando reservas? ¿Incluye cantidades cero, bajas, unidad de venta y fracciones? ¿Hay eventos de cambios, versión o consulta incremental con cursor? ¿Cómo obtenemos una lectura consistente después de una reserva?
> 3. ¿Qué operación reserva todos los renglones de un pedido si hay disponibilidad y rechaza el pedido completo si falta uno? ¿El punto de venta respeta esa reserva y bloquea vender en negativo? ¿Cómo se prorroga, confirma, anula o vence?
> 4. ¿Podemos enviar un identificador externo único, consultar el pedido por ese identificador y repetir una solicitud sin duplicar comprobantes? ¿Cómo se convierte la reserva en nota de pedido y luego en venta sin volver a descontar?
> 5. ¿Qué datos exige de cliente, sucursal, depósito, vendedor, lista, condición de pago, moneda, descuentos, impuestos, retiro y envío? ¿Cómo se informa un cobro ya recibido por Mercado Pago o transferencia sin cobrar de nuevo? ¿Qué comprobante se genera y qué paso queda a cargo del negocio?
> 6. ¿Cómo se informan facturación, despacho, cancelación, devolución parcial y reingreso de mercadería? ¿Qué alternativa oficial ofrecen si no está habilitada la API para tiendas propias?

**Prueba que pediría en la demo**. Con una unidad de un código de prueba, reservar desde la integración e intentar vender en caja. Invertir el orden, cancelar y repetir. Después reenviar el mismo pedido tras simular una respuesta perdida. Exigir una sola reserva, una sola venta y un comprobante rastreable.

### Aclaración tras la consulta comercial y alternativas para una web propia

El negocio ya consultó a Flexxus y recibió la respuesta de que no trabajan con webs a medida. Queda por distinguir si se refiere al servicio de desarrollo, al acceso de terceros a la API o a ambos. La denominación comercial «API Integraciones» no garantiza credenciales para un desarrollo propio.

**Primera opción, integración directa por un tercero.** [TGTech](https://tgtech.com.ar/integraciones/flexxus/) publica una oferta para conectar canales propios con Flexxus y menciona un módulo opcional de API o archivos programados según la licencia. Es una pista comercial independiente. No está verificada su condición de socio oficial ni su capacidad de reservar stock en esta instalación. Pedir una demostración con la versión del negocio y confirmar con Flexxus que el acceso esté permitido. Si únicamente dispone de archivos, aplicar los límites de la sección 3.

**Segunda opción, WooCommerce como intermediario.** Mantener la tienda visible, el admin y los pagos actuales. Instalar una instancia real de WooCommerce sin escaparate público, accesible para los servicios autorizados. Contratar el conector oficial solo después de probarlo. Esta vía suma alojamiento, mantenimiento de WordPress y otra copia de los pedidos y datos de clientes.

- [Flexxus para WooCommerce](https://flexxus.com.ar/integraciones-woocommerce/) documenta depósitos, disponible, variantes y generación de notas de pedido. La [API de productos](https://developer.woocommerce.com/docs/apis/rest-api/v3/products/) permite leer cantidades y la [API de pedidos](https://developer.woocommerce.com/docs/apis/rest-api/v3/orders/) permite crear pedidos. Estas capacidades por separado no demuestran el circuito completo.
- Mostrador → Flexxus → conector oficial → WooCommerce → adaptador web → Supabase. Vincular código, producto y variación. Comprobar la antigüedad de la lectura original del ERP. Una consulta exitosa a WooCommerce no demuestra que el conector esté al día.
- Web → pedido pendiente creado por API en WooCommerce → conector → Flexxus. Exigir confirmación verificable del ERP con número y detalle de la reserva antes de habilitar el cobro. Un ID de WooCommerce no alcanza. Llevar la relación entre los tres identificadores y probar que cada reintento recupera el mismo pedido.
- Comprobar qué estado importa Flexxus. WooCommerce documenta que usar `set_paid=true` cambia el pedido a procesamiento y reduce existencias. No marcar pagado para forzar la importación. Verificar que ni la acreditación ni la siguiente actualización de stock dupliquen el descuento, los correos o la facturación.
- Si solo se importan pedidos pagados, la vía podría automatizar su carga posterior. Para vender la última unidad con ambas cajas abiertas se necesita otra garantía de disponibilidad. No habilitar este modelo como stock compartido en tiempo real. Evaluar depósito separado o confirmación previa.
- Aplicar la misma prueba a cualquier otro conector habilitado. Usar una plataforma real y su API autorizada. No asumir que Flexxus permite reemplazar la plataforma por un servidor que imite sus respuestas.

**Pregunta corta para retomar la conversación con Flexxus**

> Somos clientes de Flexxus en la nube, versión 4_04.03.009.0052.01, alojados por ustedes y sin conectores contratados. Entendemos que no desarrollan integraciones para tiendas propias. El desarrollo lo asumiríamos nosotros o un tercero. ¿Podrían derivarnos al responsable técnico de integraciones y confirmar si nuestra licencia permite contratar acceso documentado para consultar disponible y crear o cancelar reservas por código? Si solo ofrecen conectores cerrados, ¿el de WooCommerce admite una tienda sin escaparate, con pagos externos y pedidos creados por la API REST? ¿Qué estado dispara la nota de pedido, cuándo queda bloqueada la mercadería en caja y cómo recibimos la confirmación o el rechazo del ERP?

**Prueba antes de contratar**. En un entorno de ensayo, crear desde la API de WooCommerce un pedido pendiente por la última unidad. Comprobar en Flexxus que aparece y que caja no puede venderla. Intentar primero con caja y confirmar que la web recibe el rechazo antes de cobrar. Repetir con cancelación y con pago externo. Cortar el conector dejando WooCommerce activo y verificar que la tienda detecta el corte. Registrar tiempos, cantidades y referencias en los tres sistemas. Si el proveedor no puede demostrar estas condiciones, no comprometer la migración de la tienda.

## 2. Alcance y decisiones

| Dato | Origen y sentido | Regla inicial |
|---|---|---|
| Disponibilidad | Flexxus → web | Comenzar con un depósito acordado que abastezca al mostrador y a la web. Usar disponible vendible, nunca sumar depósitos sin validar logística. |
| Pedidos y cobros online | Web → Flexxus | Reservar antes de ofrecer el pago, confirmar el pedido al acreditar e identificarlo como canal web. Conservar el número ERP junto al número web. |
| Venta de mostrador | Flexxus → web | Actualizar disponibilidad. No generar otro pedido web ni reenviar al ERP una venta que ya conoce. |
| Factura, remito y devolución | Flexxus → web | Inicialmente, el negocio completa los comprobantes en Flexxus. Traer su referencia y estado cuando estén disponibles. Una nota de pedido por sí sola no demuestra que se facturó o registró el cobro. |
| Precios y catálogo | Segunda etapa | Conservar Precios_Web, ofertas, descuentos por transferencia y precios protegidos. Luego validar una lista ERP contra precios finales web antes de habilitarla. Mantener fotos, textos y publicación bajo control del admin. |

El programa local PRECIOS FLEXXUS genera un Excel con código y precio. Ese archivo no transmite existencias, pedidos ni reservas. El CSV actual es una foto de un momento y sirve para comparar datos durante el piloto.

### Punto de partida del repositorio

- Los artículos simples se venden por `products.sku` y las medidas por `product_variants.sku`. Vincular el código ERP como texto conservando ceros iniciales. Detectar colisiones al normalizar espacios exteriores y mayúsculas. Nunca enviar el código agrupador como renglón de venta. El total visible del padre se deriva de sus medidas.
- [Checkout de Mercado Pago](../src/app/api/checkout/route.ts) y [transferencias](../src/app/api/checkout/transfer/route.ts) reservan en Supabase con `reserve_live_mp` y `reserve_transfer`. Hoy restan stock al comenzar, no al pagar. Ambos usan `transfer_orders` y `transfer_holds`. Ver [reservas y vencimientos](../supabase/migrations/202612170001_transfer_orders.sql) y [pagos reales](../supabase/migrations/20261217213051_live_mp_orders.sql).
- Al acreditarse se quita la reserva local. Al vencer o cancelar se restituyen unidades localmente. La [actualización manual](../supabase/migrations/20261218213820_admin_stock.sql) omite reservas activas, pero no conoce las ventas pagadas todavía pendientes de registrar en el ERP. **No basta con automatizar ese importador**.
- Conservar la verificación de Mercado Pago del servidor, la acreditación manual de transferencias, la reanudación de pagos, los controles de abuso y las alertas `mp_issue`. Excluir pedidos de prueba. No usar la vuelta del navegador como prueba del pago.

## 3. Diseño propuesto

### Conexión

Usar un adaptador del lado del servidor con operaciones internas para leer disponibilidad, reservar, consultar por referencia, confirmar, prorrogar y liberar. Estos nombres describen capacidades requeridas, no rutas publicadas por Flexxus.

- **API alojada accesible desde la web**. Next.js coordina la reserva en el checkout. Un proceso programado consume cambios y reintenta tareas persistidas. Validar frecuencia y tiempos máximos del alojamiento antes de elegir el programador.
- **Programa local**. Descartar la instalación junto al ERP para este contrato. Un programa en el negocio podría procesar archivos o consumir una interfaz habilitada por Flexxus, pero por sí mismo no obtiene acceso al servidor alojado.
- **Sin reserva fiable o sin API de escritura**. Limitarse a lectura y conciliación en prueba. Como alternativa operativa, proponer un depósito exclusivo para la web con transferencias controladas o recibir solicitudes sujetas a confirmación sin cobro. Ninguna equivale al objetivo de stock único. Acordar con el negocio antes de cambiar el circuito.

### Flexxus → tienda

1. Hacer un relevamiento completo en modo lectura. Vincular empresa, depósito, código y unidad ERP con un producto simple o una variante. Separar duplicados, códigos faltantes, packs, venta por peso o fracciones. El checkout actual opera con unidades enteras. No redondear ni convertir cajas en unidades sin equivalencia validada.
2. Preferir eventos autenticados que disparen una relectura del disponible. En su defecto consultar novedades cada 60 segundos como objetivo inicial sujeto al contrato. Sin novedades incrementales, medir un recorrido paginado completo y negociar la frecuencia viable. Guardar el cursor solo después de persistir la página. Conciliar el catálogo completo cada noche.
3. Aplicar cantidades absolutas. Un cero explícito agota el código. Una ausencia en un lote parcial no modifica nada. Si falta en un relevamiento completo validado, bloquear su venta y revisar el vínculo. Ante dato negativo o inválido, detener la venta de ese código y alertar. Rechazar eventos viejos por versión. Si no hay versiones, serializar lecturas por código y descartar lecturas iniciadas antes de una operación posterior.
4. Publicar el cambio en Supabase y recalcular el total de las variantes en la misma transacción. Actualizar vistas abiertas al recuperar foco y al abrir el carrito. Volver a validar al comprar. Si el último ciclo exitoso supera cinco minutos, mostrar «Consultar disponibilidad» y bloquear compras de los códigos afectados hasta recuperar conexión y conciliar. Estos plazos son metas del piloto, no garantías de Flexxus.

### Tienda → Flexxus

1. Validar carrito, cliente, importes y método de entrega del lado servidor. Generar una intención persistente con UUID único por compra antes de llamar al ERP. Reutilizarla en reintentos y al retomar el pago. Guardar código, depósito, cantidad, unidad, precio unitario efectivamente ofrecido, descuentos, total en ARS y contacto mínimo. Si el ERP requiere más datos, definir el mapeo antes del piloto.
2. Pedir la reserva completa al ERP con esa referencia. Solo tras confirmación registrar su identificador y vencimiento y habilitar el pago o mostrar los datos bancarios. Si falta stock, devolver el conflicto al carrito sin cobrar. Ante respuesta incierta, dejar «Verificando reserva», consultar por referencia y no crear una segunda operación.
3. Para los códigos integrados, modificar las funciones locales para que registren el pedido y los vínculos sin restar ni devolver stock por su cuenta. Refrescar el disponible desde Flexxus después de cada transición. Mientras la respuesta sea incierta, bloquear los códigos afectados. Mantener el circuito anterior para códigos fuera del piloto y separar carritos mixtos durante las pruebas.
4. Al pago real verificado o a la acreditación bancaria confirmada, registrar en la misma transacción el pago y la tarea pendiente de confirmar en Flexxus. Convertir la misma reserva, conservar el documento ERP y validar importes y cantidades. Si el ERP exige registrar un recibo aparte, vincularlo por ID de pago y asegurar un único registro. No generar un ajuste de stock adicional. Bloquear despacho y retiro hasta confirmar el registro o resolver la incidencia.
5. Cancelación, vencimiento o fallo al iniciar el pago deben solicitar la liberación una sola vez. Una extensión de transferencia requiere aceptación del ERP antes de ampliar el plazo web. Si un pago llega tarde, hay diferencia de importe o se pierde una reserva, detener el procesamiento automático, consultar ERP y pago, y derivar a revisión sin volver a vender ni reponer.
6. Un reembolso no implica que volvió la mercadería. Registrar el incidente y actualizar existencias únicamente cuando Flexxus confirme el reingreso físico o la anulación que corresponda. Para devoluciones parciales respetar las cantidades por renglón.

**Ejemplo de control**. Con 10 unidades disponibles, una venta de mostrador de 3 deja 7. Una reserva web de 2 deja 5 disponibles en ambos canales. Al pagar siguen quedando 5. Si en vez de pagar vence la reserva, vuelven a quedar 7, salvo otros movimientos. El resultado siempre proviene de una lectura del ERP.

## 4. Cambios técnicos y operación

- Crear mediante migraciones un vínculo de artículos y depósitos, una copia de disponibilidad con versión y fecha de lectura, un vínculo único pedido web ↔ referencia ERP y una cola durable de operaciones. Guardar estado, intentos, próximo intento, error resumido y referencia externa. Separar estado de pago, estado de entrega y estado de integración.
- Hacer única la combinación de pedido, operación y revisión. Procesar en orden por pedido, con bloqueo temporal recuperable. No mantener transacciones SQL abiertas durante llamadas externas. Ante corte entre éxito remoto y guardado local, consultar por referencia antes de repetir. Sin idempotencia o búsqueda concluyente, revisión humana. Para fallos temporales reintentar a los 15 s, 1 min, 5 min y 15 min con conciliación previa. Alertar inmediatamente si hay dinero cobrado. No repetir errores de datos o permisos.
- Implementar una escritura exclusiva del servidor para existencias ERP. Proteger también el guardado completo de fichas, grilla, importaciones, restauraciones y edición de variantes para que no pisen cantidades integradas. Deshabilitar CSV y edición manual de stock solo para esos códigos. Permitir corregir en Flexxus y solicitar una relectura desde el admin.
- Guardar secretos exclusivamente en servidor o servicio local. Separar pruebas y producción, privilegios mínimos y rotación. Validar firma y repetición de eventos si el proveedor ofrece webhooks. Restringir tablas internas a servicios autorizados. No registrar tokens, datos bancarios ni contactos completos en logs.
- En **Pedidos y entregas**, mostrar número ERP, estado de sincronización y acción «Consultar en Flexxus». En **Actualizar precios y stock**, mostrar última lectura, desfase, códigos sin vincular y diferencias. Alertar por conexión caída, pagos sin pedido ERP, reservas huérfanas y cola atrasada. Conciliar diariamente tanto pedidos y montos como unidades.

## 5. Implementación y criterios de salida

| Etapa | Trabajo y condición para avanzar |
|---|---|
| 0. Validación comercial y técnica | Obtener respuestas de soporte, confirmar versión y módulo, identificar depósito y reglas de caja. Probar en una empresa de ensayo la última unidad, cancelación, consulta por referencia y comprobante resultante. |
| 1. Solo lectura | Comparar durante una semana al menos 20 códigos representativos, incluidos artículos simples, medidas, ceros y últimos disponibles. Medir retraso entre una operación en caja y su reflejo web. Resolver todas las diferencias del piloto antes de habilitar escrituras. |
| 2. Pedidos de prueba | Probar ambos medios de pago, ofertas, retiro y envío, caída del conector, pago duplicado o tardío, prórroga, expiración, rechazo parcial, devolución y recuperación tras reinicio. Confirmar en Flexxus documento, depósito, importes y saldo final. |
| 3. Piloto controlado | Conciliar reservas y ventas previas al corte. No reenviar pedidos históricos. Activar por lista de códigos con supervisión del responsable de caja. Objetivo inicial de 95 % de movimientos visibles en menos de 60 s, cero sobreventas, cero descuentos o documentos duplicados y cada venta pagada rastreable en ERP. |
| 4. Ampliación | Tras una semana de piloto sin diferencias pendientes, sumar rubros gradualmente. Evaluar luego precios, altas y estados logísticos. |

**Pruebas obligatorias antes de abrir el canal**. Dos clientes y un cajero compiten por la última unidad y solo uno obtiene confirmación. Un lote antiguo no repone una unidad vendida. Una compra de varias medidas se reserva completa o se rechaza. Repetir la notificación de pago no crea otro documento. Un corte después de aceptar el pedido remoto permite recuperar su número sin duplicarlo.

**Vuelta atrás**. Ante una sobreventa, duplicado o diferencia inexplicada, pausar nuevas compras de los códigos afectados y conservar la cola, los pagos y las referencias. Seguir conciliando lo ya cobrado y liberar reservas verificadas. Reanudar solo tras comparar con Flexxus. No restaurar cantidades desde un respaldo viejo ni activar el CSV sobre pedidos sin resolver.

**Siguiente paso**. Enviar primero la pregunta corta de la sección 1 y solicitar una demostración de la vía que admitan. Con esa evidencia se podrá estimar el desarrollo y decidir entre conexión directa, proveedor autorizado y conector intermediario. No se requieren credenciales reales para esta consulta.
