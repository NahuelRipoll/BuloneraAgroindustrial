# Multi-foto y carrusel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Permitir hasta 5 fotos al crear un artículo (con drag & drop para reordenar) y agregar flechas prev/next sobre la imagen principal en la página de producto.

**Architecture:** Dos cambios independientes: (1) `ProductGallery` recibe flechas absolutas sobre `product-main-image`; `LocalProductDetail` se refactoriza para usar ese componente en lugar de duplicar la lógica. (2) `ProductEntry` reemplaza su zona de drop single por una grilla de hasta 5 miniaturas con drag & drop nativo y un estado `photos: string[]` separado de `rows`.

**Tech Stack:** React (useState, useRef), API Drag & Drop nativa del navegador, lucide-react (ChevronLeft, ChevronRight, X), optimizeImage existente.

---

## Mapa de archivos

| Archivo | Acción | Responsabilidad |
|---|---|---|
| `src/components/product-gallery.tsx` | Modificar | Agrega flechas prev/next sobre la imagen |
| `src/components/local-product-detail.tsx` | Modificar | Reemplaza galería inline por `<ProductGallery>` |
| `src/components/product-entry.tsx` | Modificar | Reemplaza drop zone single por grilla multi-foto |
| `src/app/globals.css` | Modificar | Agrega `.gallery-arrow` y `.entry-photo-grid` |
| `tests/products-ui.spec.cjs` | Modificar | Agrega tests de galería y entrada multi-foto |

---

## Task 1: ProductGallery — flechas de navegación

**Files:**
- Modify: `src/components/product-gallery.tsx`
- Modify: `src/components/local-product-detail.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1: Agregar flechas a `product-gallery.tsx`**

Reemplazar el contenido completo del archivo:

```tsx
"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function ProductGallery({ name, images }: { name: string; images: string[] }) {
  const [selected, setSelected] = useState(0);
  const prev = () => setSelected((s) => (s - 1 + images.length) % images.length);
  const next = () => setSelected((s) => (s + 1) % images.length);
  return (
    <div>
      <div className="product-main-image">
        <img src={images[selected]} alt={name} />
        {images.length > 1 && (
          <>
            <button className="gallery-arrow gallery-arrow-prev" onClick={prev} aria-label="Foto anterior">
              <ChevronLeft size={24} />
            </button>
            <button className="gallery-arrow gallery-arrow-next" onClick={next} aria-label="Foto siguiente">
              <ChevronRight size={24} />
            </button>
          </>
        )}
      </div>
      {images.length > 1 ? (
        <div className="product-thumbnails">
          {images.map((image, index) => (
            <button
              className={selected === index ? "active" : ""}
              onClick={() => setSelected(index)}
              key={image}
            >
              <img src={image} alt={`${name} ${index + 1}`} />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
```

- [ ] **Step 2: Agregar CSS de flechas en `globals.css`**

Buscar la línea `.product-main-image {` (aprox. línea 1076) y agregar `position: relative;` al bloque existente, luego agregar los nuevos selectores a continuación de `.product-thumbnails img { ... }` (aprox. línea 1736):

```css
/* En el bloque .product-main-image existente, agregar: */
  position: relative;

/* Después de .product-thumbnails img { ... }: */
.gallery-arrow { position: absolute; top: 50%; transform: translateY(-50%); z-index: 2; width: 36px; height: 36px; display: grid; place-items: center; background: rgba(0,0,0,.5); border: 0; border-radius: 50%; color: white; cursor: pointer; }
.gallery-arrow-prev { left: 10px; }
.gallery-arrow-next { right: 10px; }
.gallery-arrow:hover { background: rgba(0,0,0,.8); }
```

- [ ] **Step 3: Refactorizar `local-product-detail.tsx` para usar `ProductGallery`**

Reemplazar el contenido completo del archivo:

```tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MessageCircle, Truck } from "lucide-react";
import { draftImages, draftToProduct, readLocalDrafts } from "@/lib/local-products";
import { ProductPurchase } from "@/components/product-purchase";
import { ProductGallery } from "@/components/product-gallery";

export function LocalProductDetail({ id }: { id: string }) {
  const [ready, setReady] = useState(false);
  const draft = ready ? readLocalDrafts().find((item) => item.id === id && item.published) : undefined;
  useEffect(() => setReady(true), []);
  if (!ready) return <div className="card empty-state"><p>Cargando producto…</p></div>;
  if (!draft) return <div className="card empty-state"><h1>Producto no disponible</h1><p>Puede estar todavía en borrador o haber sido eliminado.</p><Link className="button" href="/tienda">Volver a la tienda</Link></div>;
  const product = draftToProduct(draft);
  const images = draftImages(draft);
  return <>
    <p><Link className="link" href="/tienda"><ArrowLeft size={16} /> Volver a la tienda</Link></p>
    <section className="product-layout">
      <ProductGallery name={product.name} images={images.length ? images : [product.image]} />
      <div>
        <h1 style={{ fontSize: 38 }}>{product.name}</h1>
        <p style={{ color: "#737373" }}>SKU: {product.sku} | Marca: {product.brand}</p>
        <div className="buy-box"><ProductPurchase product={product} /></div>
        <div className="card" style={{ marginTop: 18 }}>
          <h3><Truck size={18} /> Envíos a todo el país</h3>
          <p>Retiro gratis en el local. El envío se paga aparte y se coordina por WhatsApp con Andreani o Correo Argentino después de la compra.</p>
          <a className="button-muted" href="https://wa.me/5492634564130"><MessageCircle size={18} /> Consultar disponibilidad</a>
        </div>
      </div>
    </section>
    {Object.keys(product.specs).length ? (
      <section className="section">
        <div className="section-head"><div><span className="eyebrow">Ficha técnica</span><h2>Especificaciones</h2></div></div>
        <table className="table"><tbody>{Object.entries(product.specs).map(([key, value]) => <tr key={key}><th>{key}</th><td>{value}</td></tr>)}</tbody></table>
      </section>
    ) : null}
  </>;
}
```

- [ ] **Step 4: Escribir el test de galería en `tests/products-ui.spec.cjs`**

Agregar este test al final del archivo (antes del EOF):

```js
test('galería: flechas navegan entre fotos y no aparecen con una sola', async ({ page }) => {
  await page.addInitScript(() => {
    const multi = {
      id: 'gallery-multi', slug: 'gallery-multi', name: 'Producto galería', sku: 'GAL',
      brand: 'B', category: 'C', price: 100, transferPrice: 90, stock: 5,
      image: '/imagenes/logo-icon.png',
      images: ['/imagenes/logo-icon.png', '/imagenes/producto-sin-foto.svg', '/imagenes/portada-local.jpeg'],
      badge: '', diameter: '', length: '', published: true, featured: false,
    };
    const single = {
      id: 'gallery-single', slug: 'gallery-single', name: 'Producto único', sku: 'SNG',
      brand: 'B', category: 'C', price: 100, transferPrice: 90, stock: 5,
      image: '/imagenes/logo-icon.png', images: ['/imagenes/logo-icon.png'],
      badge: '', diameter: '', length: '', published: true, featured: false,
    };
    localStorage.setItem('bulonera-product-drafts', JSON.stringify([multi, single]));
  });

  // Tres fotos: flechas visibles, navegan y hacen wrap-around
  await page.goto('/producto/local/gallery-multi');
  await expect(page.getByRole('button', { name: 'Foto siguiente' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Foto anterior' })).toBeVisible();
  await page.getByRole('button', { name: 'Foto siguiente' }).click();
  await expect(page.locator('.product-thumbnails button').nth(1)).toHaveClass(/active/);
  await page.getByRole('button', { name: 'Foto siguiente' }).click();
  await expect(page.locator('.product-thumbnails button').nth(2)).toHaveClass(/active/);
  // Wrap-around: desde última foto → primera
  await page.getByRole('button', { name: 'Foto siguiente' }).click();
  await expect(page.locator('.product-thumbnails button').nth(0)).toHaveClass(/active/);
  // Wrap-around hacia atrás: desde primera → última
  await page.getByRole('button', { name: 'Foto anterior' }).click();
  await expect(page.locator('.product-thumbnails button').nth(2)).toHaveClass(/active/);

  // Una sola foto: no hay flechas
  await page.goto('/producto/local/gallery-single');
  await expect(page.getByRole('button', { name: 'Foto siguiente' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Foto anterior' })).toHaveCount(0);
});
```

- [ ] **Step 5: Correr el test nuevo**

```bash
npx playwright test tests/products-ui.spec.cjs --grep "galería" --reporter=line
```

Resultado esperado: `1 passed`

- [ ] **Step 6: Correr todos los tests del proyecto**

```bash
node --test tests/*.test.cjs && npx playwright test tests/products-ui.spec.cjs --reporter=line
```

Resultado esperado: todos pasan (los tests existentes no deben romperse).

- [ ] **Step 7: Commit**

```bash
git add src/components/product-gallery.tsx src/components/local-product-detail.tsx src/app/globals.css tests/products-ui.spec.cjs
git commit -m "feat: agrega flechas de navegación en la galería de producto"
```

---

## Task 2: ProductEntry — grilla multi-foto con drag & drop

**Files:**
- Modify: `src/components/product-entry.tsx`
- Modify: `src/app/globals.css`
- Modify: `tests/products-ui.spec.cjs`

- [ ] **Step 1: Escribir el test que falla primero**

Agregar este test al final de `tests/products-ui.spec.cjs`:

```js
test('alta: sube dos fotos y guarda ambas, primera como portada', async ({ page }) => {
  const { writes, errors } = await setup(page);
  await page.goto('/admin/productos/alta');
  await page.getByText('Artículo simple', { exact: true }).click();
  const form = page.locator('fieldset:visible').first();
  await form.getByLabel('Nombre', { exact: true }).fill('Artículo con fotos');
  await form.getByLabel('Código', { exact: true }).fill('FOTO-001');
  await form.getByLabel('Precio', { exact: true }).fill('1000');
  await form.getByLabel('Stock', { exact: true }).fill('3');

  // Subir 2 fotos a la vez
  await form.locator('input[type="file"][accept="image/*"]').setInputFiles([
    await photoFile(page, 'foto1.png', 'red'),
    await photoFile(page, 'foto2.png', 'blue'),
  ]);

  // Deben aparecer 2 miniaturas, la primera etiquetada "Portada"
  await expect(form.locator('.photo-item')).toHaveCount(2);
  await expect(form.locator('.photo-item span').first()).toHaveText('Portada');

  // La celda "Agregar foto" sigue visible (hay < 5 fotos)
  await expect(form.locator('.entry-photo-add')).toBeVisible();

  // Publicar requiere foto: con fotos debe dejar publicar
  await form.getByRole('button', { name: 'Publicar' }).click();
  await expect.poll(() => writes.length).toBe(1);
  expect(writes[0].p_images).toHaveLength(2);
  expect(writes[0].p_product.price).toBe(1000);
  expect(errors).toEqual([]);
});

test('alta: eliminar foto y límite de 5', async ({ page }) => {
  const { writes, errors } = await setup(page);
  await page.goto('/admin/productos/alta');
  await page.getByText('Artículo simple', { exact: true }).click();
  const form = page.locator('fieldset:visible').first();
  await form.getByLabel('Nombre', { exact: true }).fill('Límite fotos');
  await form.getByLabel('Código', { exact: true }).fill('LIM-001');
  await form.getByLabel('Precio', { exact: true }).fill('500');
  await form.getByLabel('Stock', { exact: true }).fill('1');

  // Subir 5 fotos
  await form.locator('input[type="file"][accept="image/*"]').setInputFiles([
    await photoFile(page, 'f1.png', 'red'),
    await photoFile(page, 'f2.png', 'blue'),
    await photoFile(page, 'f3.png', 'green'),
    await photoFile(page, 'f4.png', 'yellow'),
    await photoFile(page, 'f5.png', 'purple'),
  ]);
  await expect(form.locator('.photo-item')).toHaveCount(5);
  // Con 5 fotos la celda "Agregar" desaparece
  await expect(form.locator('.entry-photo-add')).toHaveCount(0);

  // Eliminar la segunda foto
  await form.locator('.photo-item').nth(1).getByRole('button', { name: 'Quitar foto 2' }).click();
  await expect(form.locator('.photo-item')).toHaveCount(4);
  // La celda "Agregar" vuelve
  await expect(form.locator('.entry-photo-add')).toBeVisible();

  await form.getByRole('button', { name: 'Guardar borrador' }).click();
  await expect.poll(() => writes.length).toBe(1);
  expect(writes[0].p_images).toHaveLength(4);
  expect(errors).toEqual([]);
});
```

- [ ] **Step 2: Correr los tests nuevos para confirmar que fallan**

```bash
npx playwright test tests/products-ui.spec.cjs --grep "alta:" --reporter=line
```

Resultado esperado: `2 failed` (el componente aún no tiene la grilla).

- [ ] **Step 3: Implementar la grilla en `product-entry.tsx`**

Reemplazar el contenido completo del archivo:

```tsx
import Link from "next/link";
import { useRef, useState } from "react";
import { X } from "lucide-react";
import { blankEntry, prepareEntryRows, type EntryRow } from "@/lib/quick-product-entry";
import { optimizeImage } from "@/lib/admin-product-tools";
import type { ComponentProps } from "react";
import type { ProductQuickEntry } from "./product-quick-entry";

export function ProductEntry({products,disabled,onCreate}: ComponentProps<typeof ProductQuickEntry>) {
  const [mode,setMode] = useState("");
  const [rows,setRows] = useState<EntryRow[]>([]);
  const [photos,setPhotos] = useState<string[]>([]);
  const [message,setMessage] = useState("");
  const [loading,setLoading] = useState(false);
  const [paste,setPaste] = useState("");
  const dragIndex = useRef<number | null>(null);
  const measures = mode === "Medidas";
  const first = rows[0];

  function patch(i:number, value:Partial<EntryRow>) {
    setRows(old => old.map((row,index) => i === index ? {...row,...value} : row));
  }

  async function addPhotos(files: FileList | null) {
    if (!files?.length || loading) return;
    const toAdd = [...files].slice(0, 5 - photos.length);
    if (!toAdd.length) return;
    setLoading(true);
    try {
      const optimized = await Promise.all(toAdd.map(optimizeImage));
      setPhotos((current) => [...current, ...optimized]);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No pudimos leer alguna de esas fotos.");
    } finally {
      setLoading(false);
    }
  }

  function removePhoto(index: number) {
    setPhotos((current) => current.filter((_, i) => i !== index));
  }

  function swapPhotos(from: number, to: number) {
    setPhotos((current) => {
      const next = [...current];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });
  }

  async function submit(publish:boolean) {
    const data = rows.map(row => ({...row, name:first.name, brand:first.brand, category:first.category}));
    if (measures && data.some(r => !r.diameter.trim() && !r.length.trim())) return setMessage("Completá el diámetro o largo de cada medida.");
    const prepared = prepareEntryRows(data, products, measures);
    if (Object.keys(prepared.errors).length || prepared.products.length !== 1) return setMessage(Object.values(prepared.errors)[0]?.join(" · ") || "Completá código y nombre.");
    const item = prepared.products[0];
    if (publish && (!photos[0] || !item.price || item.variants?.some(v => !v.price))) return setMessage("Para publicar agregá una foto y todos los precios.");
    const result = await onCreate([{...item, published:publish, image: photos[0] ?? "", images: photos}]);
    setMessage(result.saved ? (publish ? "Artículo publicado." : "Borrador guardado.") : "Pendiente de guardar. Revisalo en Catálogo.");
    setRows([blankEntry(first.brand,first.category)]);
    setPhotos([]);
    setPaste("");
  }

  if (!mode) return <div className="entry-options">
    {["Simple","Medidas"].map(m => <button className="button-outline" key={m} onClick={() => {setRows([blankEntry()]);setMode(m);}}>{m === "Simple" ? "Artículo simple" : "Artículo con medidas"}</button>)}
    <Link className="button" href="/admin/productos/importar">Importar CSV de Flexxus o Excel</Link>
    <Link className="link" href="/admin/productos/carga">Cargar varios en planilla</Link>
  </div>;

  return <fieldset disabled={disabled || loading} className="card admin-card admin-stack">
    <div className="admin-heading"><h2>{measures ? "Artículo con medidas" : "Artículo simple"}</h2>
      <button className="link-button" onClick={() => {if(confirm("¿Salir y descartar esta ficha?")) {setMode("");setMessage("");setPaste("");setPhotos([]);}}}>Cambiar tipo</button>
    </div>
    <div className="product-form">
      <label>Nombre<input value={first.name} onChange={e=>patch(0,{name:e.target.value})}/></label>
      {(["brand","category"] as const).map(field => <label key={field}>{field==="brand"?"Marca":"Rubro"}
        <input list={"new-"+field} value={first[field]} onChange={e=>patch(0,{[field]:e.target.value})}/>
        <datalist id={"new-"+field}>{[...new Set(products.map(p=>p[field]))].map(value=><option key={value} value={value}/>)}</datalist>
      </label>)}
    </div>
    {rows.map((row,i)=><div className="entry-line" key={row.id}>
      {(["sku","diameter","length","price","stock"] as const).map((field,j)=> !measures && (j===1||j===2) ? null :
        <label key={field}>{["Código","Diámetro","Largo","Precio","Stock"][j]}<input value={row[field]} onChange={e=>patch(i,{[field]:e.target.value})}/></label>)}
      {measures && <><button className="link-button" disabled={rows.length>=200} onClick={()=>setRows([...rows,{...row,id:crypto.randomUUID(),sku:"",image:""}])}>Duplicar</button>
      {i>0 && <button className="link-button" onClick={()=>setRows(rows.filter(r=>r!==row))}>Quitar</button>}</>}
    </div>)}
    {measures && <>
      <div className="workspace-toolbar"><button className="button-outline" disabled={rows.length>=200} onClick={()=>setRows([...rows,blankEntry()])}>Agregar medida</button>
      <button className="link-button" disabled={!first.price} onClick={()=>setRows(rows.map(r=>({...r,price:first.price})))}>Aplicar primer precio a todas</button></div>
      <details><summary>Pegar medidas desde Excel</summary>
        <textarea placeholder="Código, diámetro, largo, precio y stock (columnas de Excel)" value={paste} onChange={e=>setPaste(e.target.value)}/>
        <button className="button-outline" onClick={()=>{
          const lines=paste.trimEnd().split(/\r?\n/).map(line=>line.split("\t"));
          if(lines.length>200 || lines.some(l=>l.length!==5)) return setMessage("Pegá hasta 200 filas de cinco columnas.");
          if(rows.some(r=>r.sku||r.diameter||r.length||r.price||r.stock) && !confirm("¿Reemplazar las medidas actuales?")) return;
          setRows(lines.map(([sku,diameter,length,price,stock],i)=>({...blankEntry(),...(i===0?first:{}),sku,diameter,length,price,stock})));
          setPaste("");
        }}>Usar filas</button>
      </details>
    </>}
    <div
      className="entry-photo-grid"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); if (!disabled) void addPhotos(e.dataTransfer.files); }}
    >
      {photos.map((src, index) => (
        <div
          key={src + index}
          className="photo-item"
          draggable
          onDragStart={() => { dragIndex.current = index; }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.stopPropagation();
            const from = dragIndex.current;
            dragIndex.current = null;
            if (from === null || from === index) return;
            swapPhotos(from, index);
          }}
        >
          <img src={src} alt={`Foto ${index + 1}`} />
          {index === 0 && <span>Portada</span>}
          <button type="button" onClick={() => removePhoto(index)} aria-label={`Quitar foto ${index + 1}`}>
            <X size={15} />
          </button>
        </div>
      ))}
      {photos.length < 5 && (
        <label className="entry-photo-add">
          <span>＋ Agregar foto</span>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => { void addPhotos(e.target.files); e.target.value = ""; }}
          />
        </label>
      )}
    </div>
    <p role="status">{message}</p>
    <div className="workspace-toolbar"><button className="button-outline" onClick={()=>void submit(false)}>Guardar borrador</button>
    <button className="button" onClick={()=>void submit(true)}>Publicar</button></div>
  </fieldset>;
}
```

- [ ] **Step 4: Agregar CSS de la grilla de fotos en `globals.css`**

Agregar después de la regla `.entry-photo { ... }` (aprox. línea 665):

```css
.entry-photo-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin: 20px 0; }
.entry-photo-add { display: grid; place-items: center; min-height: 80px; border: 1px dashed #555; border-radius: 6px; color: var(--muted); font-size: 13px; cursor: pointer; }
.entry-photo-add input { display: none; }
.entry-photo-add:hover { border-color: var(--accent); color: white; }
```

- [ ] **Step 5: Correr los tests nuevos**

```bash
npx playwright test tests/products-ui.spec.cjs --grep "alta:" --reporter=line
```

Resultado esperado: `2 passed`

- [ ] **Step 6: Correr todos los tests**

```bash
node --test tests/*.test.cjs && npx playwright test tests/products-ui.spec.cjs --reporter=line
```

Resultado esperado: todos pasan sin regresiones.

- [ ] **Step 7: Commit**

```bash
git add src/components/product-entry.tsx src/app/globals.css tests/products-ui.spec.cjs
git commit -m "feat: grilla multi-foto con drag & drop en la carga de artículos"
```

---

## Self-Review

**Cobertura de spec:**
- ✅ Flechas prev/next sobre imagen principal (Task 1 Step 1-2)
- ✅ Solo aparecen con `images.length > 1` (implementado y testeado)
- ✅ Wrap-around en ambas direcciones (implementado y testeado)
- ✅ Miniaturas se conservan (código sin cambios)
- ✅ Hasta 5 fotos en ProductEntry (Task 2 Step 3, `slice(0, 5 - photos.length)`)
- ✅ Acepta múltiple a la vez + botón de agregar individual (mismo input con `multiple`)
- ✅ Thumbnail con × para eliminar (Task 2 Step 3)
- ✅ Primera etiquetada "Portada" (Task 2 Step 3)
- ✅ Drag & drop nativo para reordenar (Task 2 Step 3)
- ✅ Celda "Agregar" desaparece con 5 fotos (implementado y testeado)
- ✅ Reset de `photos` tras guardar (Task 2 Step 3, `setPhotos([])`)
- ✅ Pasa `images: photos, image: photos[0]` a `onCreate` (Task 2 Step 3)
- ✅ `LocalProductDetail` usa `ProductGallery` (Task 1 Step 3)
- ✅ Productos con foto única sin cambios visuales (testeado con `gallery-single`)
