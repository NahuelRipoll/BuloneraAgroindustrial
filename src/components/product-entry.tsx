import Link from "next/link";
import { useState } from "react";
import { blankEntry, prepareEntryRows, type EntryRow } from "@/lib/quick-product-entry";
import { optimizeImage } from "@/lib/admin-product-tools";
import type { ComponentProps } from "react";
import type { ProductQuickEntry } from "./product-quick-entry";

export function ProductEntry({products,disabled,onCreate}: ComponentProps<typeof ProductQuickEntry>) {
  const [mode,setMode] = useState("");
  const [rows,setRows] = useState<EntryRow[]>([]);
  const [message,setMessage] = useState("");
  const [loading,setLoading] = useState(false);
  const [paste,setPaste] = useState("");
  const measures = mode === "Medidas";
  const first = rows[0];
  function patch(i:number, value:Partial<EntryRow>) {
    setRows(old => old.map((row,index) => i === index ? {...row,...value} : row));
  }
  async function photo(file?: File) {
    if (!file || loading) return;
    setLoading(true);
    try { patch(0,{image:await optimizeImage(file)}); }
    catch { setMessage("No pudimos leer esa foto."); }
    finally { setLoading(false); }
  }
  async function submit(publish:boolean) {
    const data = rows.map(row => ({...row, name:first.name, brand:first.brand, category:first.category}));
    if (measures && data.some(r => !r.diameter.trim() && !r.length.trim())) return setMessage("Completá el diámetro o largo de cada medida.");
    const prepared = prepareEntryRows(data, products, measures);
    if (Object.keys(prepared.errors).length || prepared.products.length !== 1) return setMessage(Object.values(prepared.errors)[0]?.join(" · ") || "Completá código y nombre.");
    const item = prepared.products[0];
    if (publish && (!item.image || !item.price || item.variants?.some(v => !v.price))) return setMessage("Para publicar agregá una foto y todos los precios.");
    const result = await onCreate([{...item,published:publish}]);
    setMessage(result.saved ? (publish ? "Artículo publicado." : "Borrador guardado.") : "Pendiente de guardar. Revisalo en Catálogo.");
    setRows([blankEntry(first.brand,first.category)]);
    setPaste("");
  }
  if (!mode) return <div className="entry-options">
    {["Simple","Medidas"].map(m => <button className="button-outline" key={m} onClick={() => {setRows([blankEntry()]);setMode(m);}}>{m === "Simple" ? "Artículo simple" : "Artículo con medidas"}</button>)}
    <Link className="button" href="/admin/productos/importar">Importar CSV de Flexxus o Excel</Link>
    <Link className="link" href="/admin/productos/carga">Cargar varios en planilla</Link>
  </div>;
  return <fieldset disabled={disabled || loading} className="card admin-card admin-stack">
    <div className="admin-heading"><h2>{measures ? "Artículo con medidas" : "Artículo simple"}</h2>
      <button className="link-button" onClick={() => {if(confirm("¿Salir y descartar esta ficha?")) {setMode("");setMessage("");setPaste("");}}}>Cambiar tipo</button>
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
    <label className="file-drop" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(!disabled) void photo(e.dataTransfer.files[0]);}}>
      {first.image && <img className="admin-product-thumb" src={first.image} alt="Portada"/>}
      Arrastrá o elegí una foto<input type="file" accept="image/*" onChange={e=>void photo(e.target.files?.[0])}/>
    </label>
    <p role="status">{message}</p>
    <div className="workspace-toolbar"><button className="button-outline" onClick={()=>void submit(false)}>Guardar borrador</button>
    <button className="button" onClick={()=>void submit(true)}>Publicar</button></div>
  </fieldset>;
}
