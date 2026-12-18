import { useMemo, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { LocalProductDraft } from "@/lib/local-products";
import { parseDelimited } from "@/lib/admin-product-tools";
import { createSupabaseBrowserClient } from "@/lib/supabase";

type Row = { product: string; variant?: string; sku: string; name: string; previous: number; stock: number; selected: boolean; issue?: string };
const key = (sku: string) => sku.trim().toUpperCase();
const valid = (n: number) => Number.isInteger(n) && n >= 0 && n <= 2147483647;

export function StockManager({ products, disabled, busy, saved }: {
  products: LocalProductDraft[]; disabled: boolean; busy: (value: boolean) => void;
  saved: (values: Map<string, number>) => void;
}) {
  const [changes, setChanges] = useState<Row[]>([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [page, setPage] = useState(0);
  const catalog = useMemo(() => {
    const map = new Map<string, Row>();
    for (const p of products) {
      if (!p.remoteId) continue;
      for (const item of p.variants?.length ? p.variants : [p]) {
        const code = key(item.sku);
        const issue = map.has(code) ? "Código ambiguo" : p.dirty ? "Guardá los cambios pendientes" : undefined;
        map.set(code, { product: p.remoteId, variant: p.variants?.length ? item.id : undefined,
          name: p.name, sku: item.sku, previous: item.stock, stock: item.stock, selected: !issue, issue });
      }
    }
    return map;
  }, [products]);

  async function processRows(rows: Row[], apply: boolean, summary = "") {
    busy(true);
    const results: Row[] = [];
    const done = new Map<string, number>();
    try {
      const db: SupabaseClient = createSupabaseBrowserClient();
      for (let offset = 0; offset < rows.length; offset += 250) {
        setMessage((apply ? "Guardando" : "Revisando") + " · " + offset + " de " + rows.length);
        const batch = rows.slice(offset, offset + 250);
        const candidates = batch.filter(r => r.selected && !r.issue);
        const response = candidates.length ? await db.rpc("review_catalog_stock", { p_changes: candidates, p_apply: apply }) : { data: {}, error: null };
        if (response.error || !response.data) throw new Error("No se pudo verificar el stock. Revisá la conexión y la migración de stock.");
        for (const r of batch) {
          const issue = r.issue || Object.entries(response.data).find(([sku]) => sku === r.sku)?.[1] as string | undefined;
          if (apply && r.selected && !issue) done.set(r.sku, r.stock);
          else results.push({ ...r, issue, selected: !issue && r.selected });
        }
      }
      setChanges(results);
      setPage(0);
      setMessage((apply ? done.size + " actualizados. " : summary) + results.filter(r => r.issue).length + " para revisar.");
    } catch (error) {
      setChanges(apply ? rows.filter(r => !done.has(r.sku)) : []);
      setMessage(error instanceof Error ? error.message : "No se pudo completar el lote.");
    } finally {
      if (done.size) saved(done);
      busy(false);
    }
  }

  async function read(file: File) {
    busy(true);
    setChanges([]);
    try {
      const buffer = await file.arrayBuffer();
      let text: string;
      try { text = new TextDecoder("utf-8", { fatal: true }).decode(buffer); }
      catch { text = new TextDecoder("windows-1252").decode(buffer); }
      const rows = parseDelimited(text, ";");
      const header = rows.findIndex(row => row.includes("Código") && row.includes("Stock"));
      if (header < 0) throw new Error();
      const code = rows[header].indexOf("Código"), stock = rows[header].indexOf("Stock");
      const entries = new Map<string, Row>();
      let ignored = 0;
      for (const line of rows.slice(header + 1)) {
        const sku = key(line[code] || "");
        const item = catalog.get(sku);
        if (!item) { if (sku) ignored++; continue; }
        const raw = line[stock]?.trim() || "";
        const n = /^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,0+)?$/.test(raw) ? Number(raw.replaceAll(".", "").replace(",", ".")) : NaN;
        const prior = entries.get(sku);
        const issue = prior?.issue || item.issue || (!valid(n) ? "Cantidad inválida" : prior && prior.stock !== n ? "Valores contradictorios" : undefined);
        entries.set(sku, { ...item, stock: valid(n) ? n : item.previous, issue, selected: !issue });
      }
      const diff = [...entries.values()].filter(r => r.issue || r.previous !== r.stock);
      await processRows(diff, false, diff.length + " diferencias o alertas · " + ignored + " fuera del catálogo · ");
    } catch { setMessage("Elegí el CSV de Flexxus con Código y Stock."); }
    finally { busy(false); }
  }

  const selected = changes.filter(r => r.selected);
  const matches = search.trim() ? [...catalog.values()].filter(r => key(r.sku + " " + r.name).includes(key(search))).slice(0, 12) : [];
  return <fieldset disabled={disabled} className="admin-card card admin-stack">
    <label className="file-drop">Subir CSV de stock de Flexxus<input type="file" accept=".csv" onChange={e => {
      const file = e.target.files?.[0];
      if (file) void read(file);
      e.target.value = "";
    }}/></label>
    <label>Ajuste manual<input placeholder="Buscar código o artículo" value={search} onChange={e => setSearch(e.target.value)}/></label>
    {matches.map(r => <button type="button" className="button-outline" key={r.sku} disabled={!!r.issue || changes.some(c => c.sku === r.sku)} onClick={() => {
      setChanges([r, ...changes]); setSearch(""); setPage(0);
    }}>{r.sku} · {r.name} · {r.issue || r.stock}</button>)}
    <p role="status">{message}</p>
    {!!changes.length && <>
      <div className="workspace-toolbar">
        <button className="link-button" onClick={() => setChanges(changes.map(r => ({...r, selected: !r.issue && !selected.length})))}>{selected.length ? "Desmarcar todos" : "Seleccionar válidos"}</button>
        <button className="button" disabled={!selected.length || selected.some(r => !valid(r.stock) || r.stock === r.previous)} onClick={() => void processRows(changes,true)}>Aplicar {selected.length} {selected.length===1?"cambio":"cambios"}</button>
      </div>
      {changes.slice(page*40,page*40+40).map(r => {
        const patch = (value: Partial<Row>) => setChanges(changes.map(c => c === r ? {...r,...value} : c));
        return <div className="stock-line" key={r.sku}>
          <input type="checkbox" aria-label={"Incluir " + r.sku} checked={r.selected} disabled={!!r.issue} onChange={e => patch({selected:e.target.checked})}/>
          <span>{r.name} · {r.sku}</span><span>{r.previous} →</span>
          {r.issue || <input type="number" min="0" aria-label={"Nueva cantidad " + r.sku} value={Number.isNaN(r.stock) ? "" : r.stock} onChange={e => patch({stock:e.target.valueAsNumber})}/>}
        </div>;
      })}
      <div className="workspace-pagination"><button disabled={!page} onClick={() => setPage(page-1)}>Anterior</button>{page+1} / {Math.ceil(changes.length/40)}<button disabled={(page+1)*40>=changes.length} onClick={() => setPage(page+1)}>Siguiente</button></div>
    </>}
  </fieldset>;
}
