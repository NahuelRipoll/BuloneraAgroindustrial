# Rediseño integral del administrador de Bulonera Agroindustrial

Plan de trabajo · 18 de diciembre de 2026

## 1. Concepto general

Simplificar el trabajo diario en la bulonera. El administrador mostrará únicamente lo necesario para la tarea en curso, reducirá los campos que hay que completar, automatizará cálculos repetitivos y eliminará pasos innecesarios.

## 2. Nuevo panel principal

Al ingresar se verán cuatro acciones grandes en dos columnas en computadora y una en celular.

| Cargar productos | Actualizar precios y stock | Administrar catálogo | Pedidos y entregas |
|---|---|---|---|
| Incorporar artículos nuevos | Actualizar datos existentes | Buscar, editar y publicar | Revisar pagos y coordinar entregas |
| Manual o desde Flexxus | Manual o mediante archivos | Fotos, medidas y ofertas | Mercado Pago y transferencias |

El contador de pedidos destaca pendientes. En Catálogo, los filtros rápidos dan acceso a productos sin foto, sin precio y sin publicar.

Un menú lateral plegable dará acceso a las funciones secundarias.

- Ofertas.
- Gestión masiva de fotos.
- Analíticas.
- Respaldos.
- Contenido del sitio.

Se eliminarán las descripciones extensas, los encabezados repetitivos y las pantallas intermedias innecesarias.

## 3. Los cuatro flujos de trabajo

### Cargar productos

Primero se elegirá entre carga manual y carga desde archivo.

#### Carga manual

Antes de mostrar la ficha, se elegirá el tipo de artículo.

| Artículo simple | Artículo con medidas |
|---|---|
| Amoladora, martillo, lubricante | Bulones, tornillos, arandelas |
| Un código, precio y stock | Múltiples códigos, precios y cantidades |

La ficha de artículo simple mostrará inicialmente estos campos.

- Código y nombre.
- Marca y rubro con autocompletado.
- Precio y stock.
- Espacio para arrastrar fotografías.

Para artículos con medidas, los datos generales se completarán una sola vez. Debajo aparecerá una tabla editable como la siguiente.

| Código | Diámetro | Largo | Precio | Stock |
|---|---|---|---|---:|---:|
| 001234 | 8 mm | 30 mm | $150 | 200 |
| 001235 | 8 mm | 40 mm | $180 | 150 |
| 001236 | 8 mm | 50 mm | $210 | 100 |

Se podrán duplicar medidas, pegar filas desde Excel y aplicar precios comunes. El paso de rosca y otros detalles estarán disponibles cuando correspondan.

El sistema calculará automáticamente el precio de transferencia, la dirección web del producto y el stock total de las medidas.

Los campos avanzados permanecerán plegados. Se podrá guardar un borrador incompleto, publicar cuando se cumplan los requisitos o guardar y cargar otro artículo.

#### Carga desde Flexxus

1. Arrastrar el CSV de stock.
2. Detectar automáticamente códigos, nombres, marcas, rubros y cantidades.
3. Identificar artículos nuevos y agrupar medidas compatibles.
4. Elegir los productos que se quieren incorporar.
5. Revisar y guardar como borradores.

Los códigos existentes se omitirán durante las altas. Una vez guardados, los productos nuevos podrán completarse mediante el Excel de precios y la carga de fotografías.

Se conservarán la plantilla Excel y la carga por planilla como opciones adicionales.

### Actualizar precios y stock

Una única sección permitirá actualizar precios o stock mediante archivos y también hacer ajustes manuales.

#### Actualizar precios

Usar directamente el archivo `Precios_Web_AAAA-MM-DD.xlsx` generado por PRECIOS FLEXXUS.

- Detectar automáticamente las columnas Código y Precio.
- Actualizar exclusivamente artículos y medidas ya guardados en el catálogo.
- Ignorar los códigos ajenos al catálogo e informar su cantidad.
- Respetar los productos protegidos con precio manual.
- Mantener el cálculo actual del descuento por transferencia.
- Mostrar únicamente las diferencias encontradas.

#### Actualizar stock

El CSV de Flexxus será la referencia de las cantidades disponibles. El valor informado reemplazará la cantidad de la web al confirmar el lote.

| Situación | Resultado al confirmar |
|---|---|
| Web 3, Flexxus 8 | Actualizar a 8 |
| Web 20, Flexxus 5 | Actualizar a 5 |
| Flexxus indica 0 | Actualizar a 0 |
| Código ausente del archivo | Conservar stock actual |
| Código inexistente en la web | Omitir |
| Código con reserva activa | Separar para revisión |

Los valores vacíos, inválidos o contradictorios quedarán fuera de la actualización.

#### Revisión de cambios

Antes de guardar se mostrará un resumen sencillo. Ejemplo de una importación ficticia:

> **1.245 artículos analizados**
>
> 🟢 83 cambios detectados<br>
> ⚪ 1.140 sin modificaciones<br>
> 🟠 22 códigos omitidos
>
> **[ Revisar diferencias ]  [ Aplicar 83 cambios ]**

Se podrán excluir filas, corregir valores y reintentar únicamente las actualizaciones fallidas.

#### Actualización manual

Un buscador permitirá localizar artículos por código, nombre, marca o medida y modificar directamente precio y stock desde la lista.

Se conservarán las herramientas actuales de actualización porcentual, PDF y pegado de planillas dentro de opciones adicionales.

### Administrar catálogo

La pantalla tendrá un buscador permanente, filtros rápidos y una tabla compacta. Ejemplo de visualización:

| Producto | Precio | Stock | Estado | Acción |
|---|---:|---:|---|---|
| Amoladora Bremen | $85.000 | 12 | 🟢 Publicado | Editar |
| Bulón hexagonal · 15 medidas | Desde $150 | 850 | 🟢 Publicado | Editar |
| Disco de corte | $3.500 | 25 | 🟠 Sin foto | Editar |

Cada producto incluirá una miniatura y su código en segundo plano.

Al seleccionar un artículo se abrirá una ficha lateral sin abandonar la búsqueda ni perder los filtros. Desde allí se podrán gestionar fotos, datos generales, medidas, ofertas y publicación.

Los filtros principales permitirán encontrar artículos sin foto, sin precio, sin stock, borradores y publicados. Las acciones masivas aparecerán únicamente al seleccionar productos.

### Pedidos y entregas

El panel ofrece acceso directo a pedidos incluso con las transferencias desactivadas. El contador incluye transferencias pendientes, pedidos pagados sin entregar y alertas de Mercado Pago. Se conservan la confirmación bancaria, preparación, despacho, retiro y seguimiento.

## 4. Diseño y funcionamiento

- Estética moderna y profesional, conservando la identidad visual de Bulonera Agroindustrial.
- Mayor espacio entre elementos y jerarquía visual clara.
- Una acción principal destacada por pantalla.
- Formularios progresivos y opciones avanzadas desplegables.
- Ayudas breves junto a los campos que las necesiten.
- Guardado de borradores y advertencias ante cambios pendientes.
- Indicadores de progreso durante importaciones.
- Navegación por teclado y diseño adaptable a computadora y celular.

## 5. Implementación y validación

Se reorganizará el administrador existente en componentes independientes, reutilizando las herramientas de importación, fotografías, variantes y precios que ya funcionan.

Se incorporará una función específica de Supabase para actualizar stock por código, con permisos administrativos, comprobación de reservas y detección de cambios posteriores a la vista previa. Las actualizaciones de cantidades conservarán los demás datos del producto.

### Etapas

1. **Estructura y diseño.** Panel principal, navegación y componentes visuales.
2. **Carga de productos.** Fichas simples, medidas e importación guiada.
3. **Precios y stock.** Integración con archivos Flexxus, edición manual y revisión de diferencias.
4. **Catálogo y pruebas.** Edición lateral, filtros, publicación y validación integral.

### Pruebas y conservación de datos

Se comprobará el funcionamiento con archivos de prueba de gran volumen, códigos con ceros iniciales, productos con variantes, precios protegidos, stock cero, códigos ausentes, reservas activas, errores parciales y modificaciones simultáneas.

Se conservarán los productos, fotografías, precios, pedidos y funcionalidades existentes. La integración con PRECIOS FLEXXUS se realizará mediante sus archivos de exportación, sin modificar el programa externo. Las pruebas se realizarán sin alterar el catálogo comercial real.

La revisión y actualización de stock requiere la migración `20261218213820_admin_stock.sql` después de las migraciones de pedidos. La función `review_catalog_stock` verifica los valores previos y las reservas al revisar y al aplicar cada lote de hasta 250 códigos.
