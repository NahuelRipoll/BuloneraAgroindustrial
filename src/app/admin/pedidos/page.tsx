"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { SupabaseClient } from "@supabase/supabase-js";
import { AdminAuthGate } from "@/components/admin-auth-gate";
import { createSupabaseBrowserClient } from "@/lib/supabase";
import { formatCurrency } from "@/lib/format";

import { orderLabel, paymentLines } from "@/lib/order-display";

type Order = {
  order_number:number; mp_method:string|null; mp_installments:number|null;
  mp_seller:string|null; mp_payment:string|null; mp_issue:string|null; id: string; total: number; expires_at: string; payment: string; delivery: string; tracking: string;
  contact: {name:string; phone:string; mode:string};
  items: {sku:string; quantity:number; title:string}[];
};
const labels: Record<string,string> = {
  pending:"Pendiente", paid:"Pagado", cancelled:"Cancelado", expired:"Vencido", preparing:"En preparación",
  shipped:"Despachado", ready:"Listo para retirar", delivered:"Entregado",
  closed:"Cerrado", morning:"8 a 13", full:"8 a 13 y 15 a 20",
};

function Orders() {
  const db = useMemo(() => createSupabaseBrowserClient() as SupabaseClient, []);
  const [orders,setOrders] = useState<Order[]>([]);
  const [calendar,setCalendar] = useState<{day:string;schedule:string}[]>([]);
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const [page,setPage] = useState(0);
  const [account,setAccount] = useState<string | null>(null);
  const refresh = useCallback(async () => {
    const result = await db.from("transfer_orders").select("*").order("created_at",{ascending:false}).range(page*30,page*30+29);
    const dates = await db.from("shop_exceptions").select("*").order("day");
    const settings = await db.from("transfer_settings").select("account").eq("id",1).maybeSingle();
    if (result.error || dates.error || settings.error) return setError("No se pudieron cargar los pedidos o el calendario.");
    setAccount(settings.data?.account ?? "");
    setOrders(result.data);
    setCalendar(dates.data);
    setError("");
  },[db,page]);
  useEffect(() => { void refresh(); },[refresh]);

  async function run(operation: PromiseLike<{error:unknown}>) {
    setBusy(true);
    try {
      if ((await operation).error) throw new Error();
      await refresh();
    } catch { setError("No se pudo guardar. Actualizá y verificá el estado del pedido."); }
    finally { setBusy(false); }
  }
  function update(id:string,action:string) {
    if (action === "paid" && !confirm("¿Verificaste la acreditación en la cuenta bancaria?")) return;
    if (action === "cancelled" && !confirm("¿Cancelar el pedido y liberar el stock?")) return;
    const code = action === "shipped" ? prompt("Transporte y seguimiento (opcional)") : "";
    if (code === null) return;
    void run(db.rpc("manage_transfer",{ref:id,action,code:code || null}));
  }
  return <>
    {process.env.NEXT_PUBLIC_TRANSFERS_ENABLED === "true" && account === "" && <form className="cart-delivery card" style={{padding:18}} onSubmit={e => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      const value = String(data.get("alias")).trim()+" · "+String(data.get("holder")).trim();
      if (confirm("¿Activar transferencias a "+value+"? Los compradores verán estos datos. Para cambiarlos se requiere acceso a la base de datos.")) {
        void run(db.from("transfer_settings").insert({id:1,account:value}));
      }
    }}>
      <h2>Activar cobros por transferencia</h2>
      <label>Alias, CBU o CVU<input required name="alias" minLength={6} maxLength={22} pattern="[A-Za-z0-9.\-]+" /></label>
      <label>Titular de la cuenta<input required name="holder" minLength={3} maxLength={120} pattern=".*\S.*" /></label>
      <button className="button" disabled={busy}>Guardar y activar transferencias</button>
    </form>}
    {account && <p>Cuenta de cobro · {account}</p>}
    <details className="card">
      <summary>Feriados y horarios especiales</summary>
      <p>Lunes a viernes de 8 a 13 y de 15 a 20. Sábados de 8 a 13. Domingos cerrado. Cargá los feriados antes de recibir reservas. Los cambios se aplican a reservas nuevas.</p>
      <form onSubmit={e => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        void run(db.from("shop_exceptions").upsert({day:data.get("day"),schedule:data.get("schedule")}));
      }}>
        <input aria-label="Fecha" type="date" name="day" required />
        <select aria-label="Horario" name="schedule"><option value="morning">8 a 13</option><option value="closed">Cerrado</option><option value="full">Jornada completa</option></select>
        <button disabled={busy} className="button">Guardar fecha</button>
      </form>
      {calendar.map(d => <p key={d.day}>{d.day} · {labels[d.schedule]} <button disabled={busy} onClick={() => run(db.from("shop_exceptions").delete().eq("day",d.day))}>Quitar</button></p>)}
    </details>
    <button className="button-outline" onClick={refresh} disabled={busy}>Actualizar pedidos</button>
    {error && <p role="alert">{error}</p>}
    {!orders.length && !error && <p>Sin pedidos en esta página.</p>}
    {orders.map(o => {
      const shipping = o.contact.mode === "shipping";
      const next = o.delivery === "pending" ? "preparing" : o.delivery === "preparing" ? shipping ? "shipped" : "ready" : "delivered";
      const label = orderLabel(o.id,o.order_number);
      const method = o.mp_seller ? o.mp_method || "Mercado Pago" : "Transferencia bancaria";
      const message = ["📦 *Pedido " + label + "*", ...paymentLines(method,o.mp_installments), "💰 *Total de productos:* " + formatCurrency(o.total), o.payment !== "paid" ? labels[o.payment] : shipping ? "Coordinemos el envío." : "Coordinemos el retiro.", ...o.items.map(i => i.quantity+" × "+i.title),o.tracking].join("\n");
      return <article key={o.id} className="card" style={{padding:18,marginBlock:16,overflowWrap:"anywhere"}}>
        <h3>{o.contact.name} · {formatCurrency(o.total)}</h3>
        <p>Pedido {label}</p>
        {o.mp_issue && <p role="alert">Revisar en Mercado Pago antes de entregar · {o.mp_issue}</p>}
        <p>{method}{o.mp_installments && o.mp_installments > 1 ? " · " + o.mp_installments + " cuotas" : ""}{o.mp_payment && " · Pago MP " + o.mp_payment} · {labels[o.payment]} | {shipping ? "Envío a coordinar" : "Retiro en local"} · {o.payment === "paid" ? labels[o.delivery] : "—"} {o.tracking}</p>
        {o.items.map(i => <p key={i.sku}>{i.quantity} × {i.title} ({i.sku})</p>)}
        <a className="link" href={"https://wa.me/"+o.contact.phone+"?text="+encodeURIComponent(message)} target="_blank" rel="noreferrer">WhatsApp · {o.contact.phone}</a>
        {o.payment === "pending" && !o.mp_seller && <>
          <p>Vence el {new Date(o.expires_at).toLocaleString("es-AR",{timeZone:"America/Argentina/Mendoza"})}</p>
          <button disabled={busy} className="button" onClick={() => update(o.id,"paid")}>Confirmar acreditación</button>
          <button disabled={busy} className="button-outline" onClick={() => update(o.id,"extend")}>Extender 24 h hábiles</button>
          <button disabled={busy} className="button-outline" onClick={() => update(o.id,"cancelled")}>Cancelar pedido</button>
        </>}
        {!o.mp_issue && o.payment === "paid" && o.delivery !== "delivered" && <button disabled={busy} className="button" onClick={() => update(o.id,next)}>Marcar como {labels[next].toLowerCase()}</button>}
      </article>;
    })}
    <button disabled={!page} onClick={() => setPage(page-1)}>Anterior</button> Página {page+1} <button disabled={orders.length<30} onClick={() => setPage(page+1)}>Siguiente</button>
  </>;
}
export default function Page() {
  return <main className="admin-page"><div className="container"><Link href="/admin">Volver al panel</Link>
    <h1>Pedidos y entregas</h1><AdminAuthGate><Orders /></AdminAuthGate>
  </div></main>;
}
