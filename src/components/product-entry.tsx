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
  const [variantLabel,setVariantLabel] = useState("Color");
  const [description,setDescription] = useState("");
  const dragIndex = useRef<number | null>(null);
  const measures = mode === "Medidas" || mode === "Diámetro";
  const solodiameter = mode === "Diámetro";
  const variantes = mode === "Variantes";
  const multirow = measures || variantes;
  const first = rows[0];

  function patch(i:number, value:Partial<EntryRow>) {
    setRows(old => old.map((row,index) => i === index ? {...row,...value} : row));
  }

  async function addPhotos(files: FileList | null) {
    if (!files?.length || loading) return;
    setLoading(true);
    try {
      const incoming = [...files];
      const optimized = await Promise.all(incoming.map(optimizeImage));
      setPhotos((current) => {
        const toAdd = optimized.slice(0, 5 - current.length);
        return [...current, ...toAdd];
      });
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
    if (measures && data.some(r => !r.diameter.trim() && !r.length.trim())) {
      return setMessage(solodiameter ? "Completá el diámetro de cada medida." : "Completá el diámetro o largo de cada medida.");
    }
    if (variantes && data.some(r => !r.diameter.trim())) {
      return setMessage(`Completá el campo "${variantLabel.trim() || "variante"}" de cada fila.`);
    }
    const prepared = prepareEntryRows(data, products, measures, variantes ? (variantLabel.trim() || "Variante") : undefined);
    if (Object.keys(prepared.errors).length || prepared.products.length !== 1) return setMessage(Object.values(prepared.errors)[0]?.join(" · ") || "Completá código y nombre.");
    const item = prepared.products[0];
    if (publish && (!photos[0] || !item.price || item.variants?.some(v => !v.price))) return setMessage("Para publicar agregá una foto y todos los precios.");
    const result = await onCreate([{...item, published:publish, image: photos[0] ?? "", images: photos, description: description.trim() || undefined}]);
    setMessage(result.saved ? (publish ? "Artículo publicado." : "Borrador guardado.") : "Pendiente de guardar. Revisalo en Catálogo.");
    setRows([blankEntry(first.brand,first.category)]);
    setPhotos([]);
    setPaste("");
    setDescription("");
  }

  const modeLabels: Record<string, string> = { Simple: "Artículo simple", Diámetro: "Solo diámetro", Medidas: "Artículo con medidas", Variantes: "Con variantes" };

  if (!mode) return <div className="entry-options">
    {["Simple","Diámetro","Medidas","Variantes"].map(m => <button className="button-outline" key={m} onClick={() => {setRows([blankEntry()]);setMode(m);}}>{modeLabels[m]}</button>)}
    <Link className="button" href="/admin/productos/importar">Importar CSV de Flexxus o Excel</Link>
    <Link className="link" href="/admin/productos/carga">Cargar varios en planilla</Link>
  </div>;

  const fieldLabels = ["Código", variantes ? (variantLabel.trim() || "Variante") : "Diámetro", "Largo", "Precio", "Stock"];

  return <fieldset disabled={disabled || loading} className="card admin-card admin-stack">
    <div className="admin-heading"><h2>{modeLabels[mode]}</h2>
      <button className="link-button" onClick={() => {if(confirm("¿Salir y descartar esta ficha?")) {setMode("");setMessage("");setPaste("");setPhotos([]);setVariantLabel("Color");}}}>Cambiar tipo</button>
    </div>
    <div className="product-form">
      <label>Nombre<input value={first.name} onChange={e=>patch(0,{name:e.target.value.toUpperCase()})}/></label>
      {(["brand","category"] as const).map(field => <label key={field}>{field==="brand"?"Marca":"Rubro"}
        <input list={"new-"+field} value={first[field]} onChange={e=>patch(0,{[field]:field==="category"?e.target.value.toUpperCase():e.target.value})}/>
        <datalist id={"new-"+field}>{[...new Set(products.map(p=>p[field]))].map(value=><option key={value} value={value}/>)}</datalist>
      </label>)}
      {variantes && <label>Tipo de variante<input placeholder="Color, Tamaño, Modelo…" value={variantLabel} onChange={e=>setVariantLabel(e.target.value.toUpperCase())}/></label>}
    </div>
    {rows.map((row,i)=><div className="entry-line" key={row.id}>
      {(["sku","diameter","length","price","stock"] as const).map((field,j)=> {
        if (!measures && !variantes && (j===1||j===2)) return null;
        if ((solodiameter || variantes) && j===2) return null;
        return <label key={field}>{fieldLabels[j]}<input value={row[field]} onChange={e=>patch(i,{[field]:field==="sku"?e.target.value.toUpperCase():e.target.value})}/></label>;
      })}
      {multirow && <><button className="link-button" disabled={rows.length>=200} onClick={()=>setRows([...rows,{...row,id:crypto.randomUUID(),sku:"",diameter:"",length:"",image:""}])}>Duplicar</button>
      {i>0 && <button className="link-button" onClick={()=>setRows(rows.filter(r=>r!==row))}>Quitar</button>}</>}
    </div>)}
    {multirow && <>
      <div className="workspace-toolbar"><button className="button-outline" disabled={rows.length>=200} onClick={()=>setRows([...rows,blankEntry()])}>
        {variantes ? "Agregar variante" : "Agregar medida"}
      </button>
      <button className="link-button" disabled={!first.price} onClick={()=>setRows(rows.map(r=>({...r,price:first.price})))}>Aplicar primer precio a todas</button></div>
      {mode === "Medidas" && <details><summary>Pegar medidas desde Excel</summary>
        <textarea placeholder="Código, diámetro, largo, precio y stock (columnas de Excel)" value={paste} onChange={e=>setPaste(e.target.value)}/>
        <button className="button-outline" onClick={()=>{
          const lines=paste.trimEnd().split(/\r?\n/).map(line=>line.split("\t"));
          if(lines.length>200 || lines.some(l=>l.length!==5)) return setMessage("Pegá hasta 200 filas de cinco columnas.");
          if(rows.some(r=>r.sku||r.diameter||r.length||r.price||r.stock) && !confirm("¿Reemplazar las medidas actuales?")) return;
          setRows(lines.map(([sku,diameter,length,price,stock],i)=>({...blankEntry(),...(i===0?first:{}),sku,diameter,length,price,stock})));
          setPaste("");
        }}>Usar filas</button>
      </details>}
    </>}
    <div
      className="entry-photo-grid"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); if (!disabled) void addPhotos(e.dataTransfer.files); }}
    >
      {photos.map((src, index) => (
        <div
          key={`${src}-${index}`}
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
    <label>Descripción<textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Descripción del artículo (opcional)" rows={4}/></label>
    <p role="status">{message}</p>
    <div className="workspace-toolbar"><button className="button-outline" onClick={()=>void submit(false)}>Guardar borrador</button>
    <button className="button" onClick={()=>void submit(true)}>Publicar</button></div>
  </fieldset>;
}
