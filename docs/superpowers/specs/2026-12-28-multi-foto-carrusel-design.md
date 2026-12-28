# Multi-foto en alta de producto y carrusel en vitrina

## Contexto

La pantalla "Cargar productos → Artículo simple" (`product-entry.tsx`) actualmente permite subir una sola foto. La galería de producto en la tienda (`product-gallery.tsx`) muestra miniaturas clicables pero no tiene flechas de navegación. Se pide:

1. Permitir hasta 5 fotos al crear un artículo, con reordenamiento drag & drop para elegir la portada.
2. Agregar flechas prev/next sobre la foto principal en la página de producto.

## Archivos involucrados

| Archivo | Cambio |
|---|---|
| `src/components/product-gallery.tsx` | Agregar flechas ChevronLeft / ChevronRight |
| `src/components/product-entry.tsx` | Reemplazar zona de drop single por grilla multi-foto con drag & drop |

Los demás archivos (`product-admin.tsx`, `local-products.ts`, `supabase-products.ts`) **no se modifican**: el modelo de datos (`images[]` en `LocalProductDraft`, tabla `product_images` en Supabase) y la lógica de guardado (`saveToSupabase`) ya soportan múltiples imágenes.

## Parte 1 — ProductGallery: flechas de navegación

### Comportamiento
- Dos botones con `ChevronLeft` / `ChevronRight` (lucide-react) superpuestos sobre la imagen principal, centrados verticalmente en los bordes izquierdo y derecho.
- Solo se renderizan cuando `images.length > 1`.
- Click izquierda: `selected = (selected - 1 + images.length) % images.length` (wrap-around).
- Click derecha: `selected = (selected + 1) % images.length` (wrap-around).
- Las miniaturas clicables existentes se conservan sin cambios.

### Lo que no cambia
- Estado `selected` y su inicialización en 0.
- Renderizado de miniaturas y lógica de click.

## Parte 2 — ProductEntry: grilla multi-foto con drag & drop

### Estado nuevo
```
const [photos, setPhotos] = useState<string[]>([])
```
Local al componente. Separado de `rows` (que sigue manejando código, nombre, precio, etc.).

Al llamar `submit()` se pasa al draft: `image: photos[0] ?? ""` y `images: photos`.

### UI de la grilla
- Se reemplaza el único `<label className="file-drop">` por una grilla de fotos.
- Cada celda ocupa una miniatura (aprox. 100×100 px):
  - Muestra la imagen.
  - Botón × en esquina superior derecha para eliminar.
  - Primera celda etiquetada "Portada" debajo de la miniatura.
- Si `photos.length < 5`, se muestra una celda extra "＋ Agregar foto" con file input (single o multiple).
- El drop zone (drag de archivos desde el sistema operativo) cubre toda la grilla; también acepta `multiple`.

### Límite
Al agregar archivos: `const toAdd = [...files].slice(0, 5 - photos.length)`. Se procesan con `optimizeImage` existente. Si ya hay 5 fotos, el input y la celda "＋" desaparecen.

### Drag & drop para reordenar
- API nativa del navegador (`draggable`, `onDragStart`, `onDragOver`, `onDrop`). Sin librerías externas.
- `dragStart`: guarda el índice de origen en un `useRef<number | null>`.
- `dragOver`: `e.preventDefault()` para habilitar el drop.
- `drop`: intercambia las posiciones en el array `photos`. La primera posición siempre es la portada.
- No hay animación de reordenamiento; el intercambio es inmediato al soltar.

### Submit
```js
const result = await onCreate([{
  ...item,
  published,
  image: photos[0] ?? "",
  images: photos,
}]);
```
`saveToSupabase` en `product-admin.tsx` ya itera `draft.images` para subir a Supabase Storage — no requiere cambios.

### Reset al guardar
Tras `onCreate` exitoso, `setPhotos([])` junto con el reset existente de `rows`.

## Lo que no se toca

- `product-admin.tsx` — `addImageFiles`, `removeImage`, `saveToSupabase` sin cambios.
- `local-products.ts` — `LocalProductDraft.images[]` ya existe.
- `supabase-products.ts` — lectura de `product_images` sin cambios.
- `product-quick-entry.tsx` (carga rápida en grilla) — sigue con foto única por fila, no es el alcance.

## Criterios de éxito

1. En "Cargar productos → Artículo simple": se pueden subir hasta 5 fotos (arrastradas o seleccionadas), reordenar con drag & drop, eliminar individualmente y la primera queda como portada al guardar.
2. En la página de producto: las flechas prev/next aparecen solo cuando hay más de una foto y navegan entre ellas con wrap-around.
3. Los productos con una sola foto (caso mayoritario actual) no muestran cambio visual en la galería.
