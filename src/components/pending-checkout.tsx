"use client";

import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/format";

export type Pending = { order_number?:number; order:string; token:string; expires:number; total:number; mode:string; lines:[string,number][] };
const key = "mp-reservations";

export function activeOrders():Pending[] {
  try {
    const orders:Pending[] = JSON.parse(localStorage.getItem(key) || "[]");
    return orders.filter(o => o.expires > Date.now() && Array.isArray(o.lines));
  } catch { return []; }
}

export function saveOrder(order:string, pending?:Pending) {
  const list = activeOrders().filter(o => o.order !== order);
  if (pending) list.unshift(pending);
  try { localStorage.setItem(key,JSON.stringify(list)); } catch {}
  return list;
}

export function sameCart(a:Pending["lines"],b:Pending["lines"]) {
  return a.length === b.length && a.every(([id,qty]) => b.some(([other,count])=>id===other && qty===count));
}

export function PendingCheckout({reservation,onChange}:{reservation:Pending;onChange:(state:string)=>void}) {
  const [now,setNow] = useState(Date.now());
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const {order,token,total,mode,expires} = reservation;
  const seconds = Math.max(0,Math.ceil((expires-now)/1000));
  useEffect(()=>{
    const timer = window.setInterval(()=>setNow(Date.now()),1000);
    return ()=>window.clearInterval(timer);
  },[]);
  useEffect(()=>{
    if (!seconds && !busy) onChange("timeout");
  },[seconds,busy,onChange]);

  async function act(action:"resume"|"cancel") {
    if (busy || (action==="cancel" && !confirm("¿Cancelar este pedido y liberar los productos reservados? El carrito se conserva."))) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/checkout/status",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({order,token,action})});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No pudimos verificar el pedido.");
      if (action==="resume" && data.url) {
        const url = new URL(data.url);
        if (url.protocol!=="https:" || !/(^|\.)mercadopago\.com\.ar$/.test(url.hostname)) throw new Error("Enlace de pago inválido.");
        window.location.assign(url.href);
        return;
      }
      onChange(data.status);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No pudimos verificar el pedido.");
    } finally { setBusy(false); }
  }

  return <section className="pending-checkout">
    <strong>Compra pendiente{reservation.order_number && " #" + reservation.order_number} · {formatCurrency(total)}</strong>
    <span>{mode==="shipping" ? "Envío a coordinar" : "Retiro en el local"} · Reserva por {Math.floor(seconds/60)}:{String(seconds%60).padStart(2,"0")} min</span>
    <button className="button" disabled={busy || !seconds} onClick={()=>act("resume")}>Retomar pago con Mercado Pago</button>
    <button className="button-outline" disabled={busy || !seconds} onClick={()=>act("cancel")}>Cancelar compra y liberar reserva</button>
    {busy && <small role="status">Verificando el pago…</small>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
