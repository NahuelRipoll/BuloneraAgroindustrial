# Autocomplete en barra de búsqueda — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Agregar sugerencias en tiempo real al campo de búsqueda del header: mientras el usuario escribe, aparece un dropdown con hasta 5 productos (miniatura + nombre + precio), navegable con teclado.

**Architecture:** Se crea una API route `/api/sugerencias` que consulta Supabase con ilike sobre nombre/SKU/marca y devuelve hasta 5 productos. El header reemplaza su `<form>` estático por un componente React cliente `SearchAutocomplete` que llama a la API con debounce de 300ms y muestra el dropdown.

**Tech Stack:** Next.js 14 (App Router), TypeScript, Supabase JS client, React hooks, CSS en `globals.css`.

---

## Archivos

| Acción | Archivo |
|---|---|
| Crear | `src/app/api/sugerencias/route.ts` |
| Crear | `src/components/search-autocomplete.tsx` |
| Modificar | `src/components/header.tsx` |
| Modificar | `src/app/globals.css` |
| Crear | `tests/sugerencias.test.cjs` |

---

### Task 1: API route `/api/sugerencias`

**Files:**
- Create: `src/app/api/sugerencias/route.ts`
- Test: `tests/sugerencias.test.cjs`

- [ ] **Step 1: Crear el archivo de test**

Crear `tests/sugerencias.test.cjs`:

```javascript
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { stripTypeScriptTypes } = require('node:module');
const vm = require('node:vm');

function routeGet(api) {
  const context = {
    exports: {},
    URL,
    console,
    require: (name) => name === 'next/server' ? { NextResponse: Response } : api,
  };
  const source = stripTypeScriptTypes(readFileSync('src/app/api/sugerencias/route.ts', 'utf8'))
    .replace(/import \{([^}]+)\} from "([^"]+)";/g, 'const {$1} = require("$2");')
    .replace(/export /g, '');
  vm.runInNewContext(source + '\nexports.GET = GET;', context);
  return context.exports.GET;
}

const origin = 'http://localhost:3000';

function makeSupabase(rows, error = null) {
  return {
    from: () => ({
      select: function () { return this; },
      eq: function () { return this; },
      or: function () { return this; },
      order: function () { return this; },
      limit: async function () { return { data: error ? null : rows, error }; },
    }),
    storage: { from: () => ({ getPublicUrl: (path) => ({ data: { publicUrl: `https://cdn.example.com/${path}` } }) }) },
  };
}

test('devuelve [] si q tiene menos de 2 caracteres', async () => {
  const get = routeGet({ hasSupabaseConfig: () => true, createSupabaseBrowserClient: () => null });
  assert.deepEqual(await (await get(new Request(`${origin}/api/sugerencias?q=a`))).json(), []);
  assert.deepEqual(await (await get(new Request(`${origin}/api/sugerencias`))).json(), []);
});

test('devuelve [] si Supabase no está configurado', async () => {
  const get = routeGet({ hasSupabaseConfig: () => false, createSupabaseBrowserClient: () => null });
  assert.deepEqual(await (await get(new Request(`${origin}/api/sugerencias?q=bulón`))).json(), []);
});

test('mapea correctamente id, slug, name, price e image externa', async () => {
  const rows = [
    { id: '1', slug: 'bulon-m10', name: 'Bulón M10', price: '1250', product_images: [{ external_url: 'https://cdn.example.com/img.jpg', storage_path: null, position: 0 }] },
  ];
  const get = routeGet({ hasSupabaseConfig: () => true, createSupabaseBrowserClient: () => makeSupabase(rows) });
  const data = await (await get(new Request(`${origin}/api/sugerencias?q=bulón`))).json();
  assert.equal(data.length, 1);
  assert.deepEqual(data[0], { id: '1', slug: 'bulon-m10', name: 'Bulón M10', price: 1250, image: 'https://cdn.example.com/img.jpg' });
});

test('usa storage path cuando no hay external_url', async () => {
  const rows = [
    { id: '2', slug: 'bulon-m12', name: 'Bulón M12', price: '1890', product_images: [{ external_url: null, storage_path: 'productos/foto.jpg', position: 0 }] },
  ];
  const get = routeGet({ hasSupabaseConfig: () => true, createSupabaseBrowserClient: () => makeSupabase(rows) });
  const data = await (await get(new Request(`${origin}/api/sugerencias?q=bulón`))).json();
  assert.equal(data[0].image, 'https://cdn.example.com/productos/foto.jpg');
});

test('usa imagen fallback si no hay imágenes', async () => {
  const rows = [
    { id: '3', slug: 'disco', name: 'Disco de corte', price: '500', product_images: [] },
  ];
  const get = routeGet({ hasSupabaseConfig: () => true, createSupabaseBrowserClient: () => makeSupabase(rows) });
  const data = await (await get(new Request(`${origin}/api/sugerencias?q=disco`))).json();
  assert.equal(data[0].image, '/imagenes/producto-sin-foto.svg');
});

test('devuelve [] si Supabase retorna error', async () => {
  const get = routeGet({ hasSupabaseConfig: () => true, createSupabaseBrowserClient: () => makeSupabase([], new Error('DB error')) });
  assert.deepEqual(await (await get(new Request(`${origin}/api/sugerencias?q=test`))).json(), []);
});
```

- [ ] **Step 2: Ejecutar test y verificar que falla**

```bash
node --test tests/sugerencias.test.cjs
```

Esperado: error porque `src/app/api/sugerencias/route.ts` no existe.

- [ ] **Step 3: Crear la API route**

Crear `src/app/api/sugerencias/route.ts`:

```typescript
import { NextResponse } from "next/server";
import { createSupabaseBrowserClient, hasSupabaseConfig } from "@/lib/supabase";

type Suggestion = { id: string; slug: string; name: string; image: string; price: number };

type ImageRow = { storage_path: string | null; external_url: string | null; position: number };

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const raw = searchParams.get("q")?.trim() ?? "";
  // Mínimo 2 caracteres para buscar
  if (raw.length < 2) return NextResponse.json([]);
  // Eliminar caracteres que rompen el filtro PostgREST ilike
  const q = raw.replace(/[%_\\,()]/g, " ").trim();
  if (q.length < 2) return NextResponse.json([]);

  if (!hasSupabaseConfig()) return NextResponse.json([]);

  try {
    const supabase = createSupabaseBrowserClient();
    const { data, error } = await supabase
      .from("products")
      .select("id,slug,name,price,product_images(storage_path,external_url,position)")
      .eq("published", true)
      .or(`name.ilike.%${q}%,sku.ilike.%${q}%,brand.ilike.%${q}%`)
      .order("name")
      .limit(5);

    if (error || !data) return NextResponse.json([]);

    const suggestions: Suggestion[] = data.map((row) => {
      const images: ImageRow[] = [...(row.product_images as ImageRow[] || [])].sort((a, b) => a.position - b.position);
      const first = images[0];
      const image = first?.external_url
        || (first?.storage_path ? supabase.storage.from("product-images").getPublicUrl(first.storage_path).data.publicUrl : "")
        || "/imagenes/producto-sin-foto.svg";
      return { id: row.id as string, slug: row.slug as string, name: row.name as string, image, price: Number(row.price) };
    });

    return NextResponse.json(suggestions);
  } catch {
    return NextResponse.json([]);
  }
}
```

- [ ] **Step 4: Ejecutar tests y verificar que pasan**

```bash
node --test tests/sugerencias.test.cjs
```

Esperado: todos los tests en verde (`pass`).

- [ ] **Step 5: Commit**

```bash
git add src/app/api/sugerencias/route.ts tests/sugerencias.test.cjs
git commit -m "feat: agrega API route /api/sugerencias para autocomplete"
```

---

### Task 2: Estilos CSS del dropdown

**Files:**
- Modify: `src/app/globals.css`

- [ ] **Step 1: Agregar estilos al final de globals.css**

Agregar al final de `src/app/globals.css` (antes del último `}` si hay uno, o al final del archivo):

```css
/* Search autocomplete */
.search { position: relative; }

.search-suggestions {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 48px; /* deja espacio para el botón de buscar */
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 6px;
  box-shadow: 0 8px 24px rgba(0,0,0,.5);
  z-index: 100;
  list-style: none;
  margin: 0;
  padding: 4px 0;
  overflow: hidden;
}

.search-suggestion {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  cursor: pointer;
  border-bottom: 1px solid var(--line);
  transition: background .1s;
}

.search-suggestion:last-of-type { border-bottom: none; }

.search-suggestion:hover,
.search-suggestion.active {
  background: rgba(241,90,36,.1);
}

.search-suggestion-img {
  width: 36px;
  height: 36px;
  object-fit: contain;
  border-radius: 3px;
  background: var(--panel-2);
  flex-shrink: 0;
}

.search-suggestion-name {
  flex: 1;
  font-size: 13px;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.search-suggestion-price {
  font-size: 12px;
  font-weight: 700;
  color: var(--brand);
  white-space: nowrap;
  flex-shrink: 0;
}

.search-suggestion-empty {
  padding: 12px;
  font-size: 13px;
  color: var(--muted);
  text-align: center;
}

.search-suggestion-all {
  display: block;
  padding: 9px 12px;
  font-size: 12px;
  color: var(--muted);
  border-top: 1px solid var(--line);
  cursor: pointer;
}

.search-suggestion-all:hover { color: var(--text); }
.search-suggestion-all a { color: inherit; }
```

- [ ] **Step 2: Verificar que el proyecto compila sin errores**

```bash
npx next build 2>&1 | tail -5
```

Esperado: sin errores de CSS.

- [ ] **Step 3: Commit**

```bash
git add src/app/globals.css
git commit -m "feat: agrega estilos CSS para dropdown de autocomplete"
```

---

### Task 3: Componente `SearchAutocomplete`

**Files:**
- Create: `src/components/search-autocomplete.tsx`

- [ ] **Step 1: Crear el componente**

Crear `src/components/search-autocomplete.tsx`:

```tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { formatCurrency } from "@/lib/format";

type Suggestion = { id: string; slug: string; name: string; image: string; price: number };

export function SearchAutocomplete() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  // Fetch con debounce de 300ms
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/sugerencias?q=${encodeURIComponent(query.trim())}`);
        const data: Suggestion[] = await res.json();
        setSuggestions(data);
        setOpen(true);
      } catch {
        setSuggestions([]);
        setOpen(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Cerrar al hacer clic afuera
  useEffect(() => {
    function onMouseDown(e: MouseEvent) {
      if (formRef.current && !formRef.current.contains(e.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, []);

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, -1));
    } else if (e.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    if (activeIndex >= 0 && suggestions[activeIndex]) {
      e.preventDefault();
      router.push(`/producto/${suggestions[activeIndex].slug}`);
      setOpen(false);
    }
    // Sin item activo: el form navega normalmente a /buscar?q=...
  }

  function selectSuggestion(slug: string) {
    setOpen(false);
    setActiveIndex(-1);
    router.push(`/producto/${slug}`);
  }

  return (
    <form className="search" action="/buscar" onSubmit={handleSubmit} ref={formRef}>
      <input
        name="q"
        value={query}
        onChange={(e) => { setQuery(e.target.value); setActiveIndex(-1); }}
        onKeyDown={handleKeyDown}
        aria-label="Buscar productos"
        aria-expanded={open}
        aria-autocomplete="list"
        aria-controls="search-suggestions"
        placeholder="¿Qué estás buscando? Ej: bulón 8.8, discos, bocallaves"
        autoComplete="off"
      />
      {open && (
        <ul id="search-suggestions" className="search-suggestions" role="listbox">
          {suggestions.length === 0 ? (
            <li className="search-suggestion-empty">No encontramos coincidencias</li>
          ) : suggestions.map((s, i) => (
            <li
              key={s.id}
              role="option"
              aria-selected={i === activeIndex}
              className={`search-suggestion${i === activeIndex ? " active" : ""}`}
              onMouseDown={() => selectSuggestion(s.slug)}
              onMouseEnter={() => setActiveIndex(i)}
            >
              <img src={s.image} alt="" className="search-suggestion-img" />
              <span className="search-suggestion-name">{s.name}</span>
              <span className="search-suggestion-price">{formatCurrency(s.price)}</span>
            </li>
          ))}
          <li className="search-suggestion-all">
            <a href={`/buscar?q=${encodeURIComponent(query)}`}>Ver todos los resultados →</a>
          </li>
        </ul>
      )}
      <button type="submit" aria-label="Buscar"><Search size={20} /></button>
    </form>
  );
}
```

- [ ] **Step 2: Verificar tipos con TypeScript**

```bash
npx tsc --noEmit 2>&1 | head -20
```

Esperado: sin errores.

- [ ] **Step 3: Commit**

```bash
git add src/components/search-autocomplete.tsx
git commit -m "feat: agrega componente SearchAutocomplete con dropdown"
```

---

### Task 4: Integrar en el header

**Files:**
- Modify: `src/components/header.tsx`

- [ ] **Step 1: Reemplazar el `<form>` existente en header.tsx**

En `src/components/header.tsx`, la línea 25-28 actual es:

```tsx
          <form className="search" action="/buscar">
            <input name="q" aria-label="Buscar productos" placeholder="¿Qué estás buscando? Ej: bulón 8.8, discos, bocallaves" />
            <button type="submit" aria-label="Buscar"><Search size={20} /></button>
          </form>
```

Reemplazarla por:

```tsx
          <SearchAutocomplete />
```

Y agregar el import al inicio del archivo (junto a los otros imports):

```tsx
import { SearchAutocomplete } from "@/components/search-autocomplete";
```

También eliminar `Search` de los imports de lucide-react ya que ahora lo usa el componente interno (quedará así):

```tsx
import { Menu, ShoppingBag, User, X } from "lucide-react";
```

- [ ] **Step 2: Verificar tipos**

```bash
npx tsc --noEmit 2>&1 | head -20
```

Esperado: sin errores.

- [ ] **Step 3: Probar manualmente en el navegador**

```bash
npm run dev
```

Abrir `http://localhost:3000` y verificar:
- Escribir 2+ caracteres → aparece dropdown
- Escribir 1 carácter → no aparece dropdown
- Clic en sugerencia → navega al producto
- Enter sin sugerencia activa → navega a `/buscar?q=...`
- ↓↑ → navegan por las sugerencias (resaltadas en naranja)
- Escape → cierra el dropdown
- Clic afuera → cierra el dropdown

- [ ] **Step 4: Commit final**

```bash
git add src/components/header.tsx
git commit -m "feat: integra SearchAutocomplete en el header"
```
