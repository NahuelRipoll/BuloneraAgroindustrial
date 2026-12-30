# Autocomplete en barra de búsqueda

**Fecha:** 2026-12-30  
**Proyecto:** Bulonera Agroindustrial

## Objetivo

Agregar sugerencias en tiempo real al campo de búsqueda del header, de modo que mientras el usuario escribe aparezca un dropdown con hasta 5 productos coincidentes mostrando miniatura, nombre y precio.

## Estilo visual aprobado

Dropdown oscuro consistente con el header:
- Fondo `#1a1a1a`, borde sutil, sombra para separación visual
- Cada item: miniatura del producto (36x36px) + nombre + precio en naranja
- Último item: link "Ver todos los resultados →"
- Item activo (hover / foco con teclado): resaltado en naranja (`#f97316`)

## Arquitectura

### 1. API route — `/api/sugerencias`

- **Método:** `GET /api/sugerencias?q=<término>`
- **Lógica:** consulta Supabase filtrando productos publicados cuyo nombre, SKU o marca contenga el término (case-insensitive, normalizado)
- **Respuesta:** array de hasta 5 objetos `{ id, slug, name, image, price }`
- **Sin variantes ni specs** — solo los campos necesarios para el dropdown
- **Sin autenticación** — es información pública del catálogo

### 2. Componente `SearchAutocomplete`

Reemplaza el `<form>` actual en `src/components/header.tsx`.

**Estado interno:**
- `query` — valor del input
- `suggestions` — array de productos sugeridos
- `loading` — booleano para estado de carga
- `activeIndex` — índice del item activo con teclado (-1 = ninguno)
- `open` — si el dropdown está visible

**Comportamiento:**
- No dispara búsqueda si `query.length < 2`
- Debounce de 300ms antes de llamar a la API
- Si la API falla, el dropdown no aparece (falla silenciosamente)
- Clic afuera o `Escape` cierra el dropdown
- `↑` / `↓` navegan entre items; `Enter` sobre un item navega a `/producto/[slug]`
- `Enter` sin item seleccionado envía el form a `/buscar?q=...` (igual que hoy)

**Accesibilidad:**
- Input con `aria-expanded`, `aria-autocomplete="list"`, `aria-controls`
- Dropdown con `role="listbox"`
- Cada sugerencia con `role="option"` y `aria-selected`
- `Escape` cierra y devuelve foco al input

### 3. Estados del dropdown

| Situación | Comportamiento |
|---|---|
| `query < 2 chars` | Dropdown oculto |
| Cargando | Spinner sutil o items en skeleton |
| Resultados encontrados | Lista de hasta 5 + "Ver todos" |
| Sin resultados | Mensaje "No encontramos coincidencias" |
| Error de red | Dropdown no aparece, form sigue funcionando |

## Archivos afectados

| Archivo | Cambio |
|---|---|
| `src/app/api/sugerencias/route.ts` | Nuevo — API route |
| `src/components/search-autocomplete.tsx` | Nuevo — componente del dropdown |
| `src/components/header.tsx` | Reemplaza `<form>` por `<SearchAutocomplete>` |

## Fuera de alcance

- Búsqueda por categorías en el dropdown
- Historial de búsquedas recientes
- Analytics de términos buscados
- Cambios en la página `/buscar`
