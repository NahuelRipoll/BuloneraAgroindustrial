"use client";

import { MessageCircle, Minus, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { OrderWhatsApp } from "@/components/order-whatsapp";
import { activeOrders, PendingCheckout, sameCart, saveOrder, type Pending } from "@/components/pending-checkout";
import { formatCurrency } from "@/lib/format";
import { orderContact } from "@/lib/order-contact";
import { useState, useRef, useEffect } from "react";
import { orderLabel } from "@/lib/order-display";

type Receipt = {order_number?:number;id:string; token:string; total:number; expires:string; account:string; products?:string[]; message?:string; shipping:boolean; payment:string; tracking?:string};
const storageKey = "transfer-receipt";

export function CartDrawer() {
  const [method, setMethod] = useState<"mp" | "transfer">("mp");
  const [paying, setPaying] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [delivery, setDelivery] = useState("pickup");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [receipt, setReceipt] = useState<Receipt>();
  const ref = useRef("");
  const shipping = delivery === "shipping";
  const [transfers,setTransfers] = useState(false);
  const live = process.env.NEXT_PUBLIC_MP_PRODUCTION === "true";
  const [enabled,setEnabled] = useState(false);
  const mp = live ? enabled : process.env.NEXT_PUBLIC_MERCADOPAGO_ENABLED === "true";
  const transfer = transfers && (!mp || method === "transfer");
  const { items, isOpen, closeCart, updateQuantity, removeItem, subtotal, transferTotal, clearCart } = useCart();
  const [reservations,setReservations] = useState<Pending[]>([]);
  const lines = items.map(({product,quantity}):[string,number]=>[product.id,quantity]);
  const pending = reservations.find(o=>sameCart(o.lines,lines));
  useEffect(()=>{
    if (!isOpen || !live) return;
    const refresh = () => { setReservations(activeOrders()); setPaying(false); };
    refresh();
    window.addEventListener("pageshow",refresh);
    return ()=>window.removeEventListener("pageshow",refresh);
  },[isOpen,live]);
  const [loadingMethods, setLoadingMethods] = useState(true);
  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    const available = async (path: string) => {
      try {
        const response = await fetch(path, {signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]), cache:"no-store"});
        return response.ok && (await response.json()).enabled === true;
      } catch { return false; }
    };
    Promise.all([
      live && available("/api/checkout"),
      process.env.NEXT_PUBLIC_TRANSFERS_ENABLED === "true" && available("/api/checkout/transfer"),
    ]).then(([mercadoPago, bank]) => {
      if (controller.signal.aborted) return;
      setEnabled(mercadoPago);
      setTransfers(bank);
      setLoadingMethods(false);
    });
    return () => controller.abort();
  },[live,isOpen]);

  useEffect(() => {
    if (!transfers || !isOpen) return;
    try {
      const stored = sessionStorage.getItem(storageKey);
      if (stored) {
        const saved: Receipt = JSON.parse(stored);
        setReceipt(saved);
        if (!saved.order_number || saved.payment === "pending") void checkReceipt(saved);
      }
    } catch { /* El navegador puede bloquear el almacenamiento. */ }
  }, [isOpen,transfers]);

  useEffect(() => {
    if (!isOpen || receipt?.payment !== "pending") return;
    const refresh = () => {
      if (document.visibilityState === "visible") void checkReceipt(receipt);
    };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, [isOpen,receipt]);

  async function checkReceipt(order: Receipt) {
    setPaymentError("");
    try {
      const result = await fetch("/api/checkout/transfer", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ref:order.id,token:order.token}),
      });
      if (!result.ok) throw new Error();
      const data = await result.json();
      const updated = {...order, order_number:data.order_number ?? order.order_number, payment:data.payment, tracking:data.tracking, expires:data.expires_at};
      setReceipt(current => current?.id === order.id ? updated : current);
      if (JSON.parse(sessionStorage.getItem(storageKey) || "null")?.id === order.id)
        sessionStorage.setItem(storageKey, JSON.stringify(updated));
    } catch { setPaymentError("No pudimos consultar la transferencia. Volvé a intentarlo."); }
  }

  async function checkout() {
    const contact = orderContact({ name, phone: phone.length === 10 ? "549"+phone : phone, mode: delivery });
    if (!contact && (live || transfer || shipping || name || phone)) {
      setPaymentError("Ingresá tu nombre y WhatsApp con código de país y área (10 a 15 dígitos).");
      return;
    }
    if (paying) return;
    setPaying(true);
    setPaymentError("");
    try {
      if (transfer && !ref.current) ref.current = crypto.randomUUID();
      const response = await fetch(transfer ? "/api/checkout/transfer" : "/api/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...(contact ? { contact } : {}), ...(transfer ? { ref: ref.current, total: transferTotal } : live ? {total:subtotal} : {}), items: items.map(({ product, quantity }) => ({ id: product.id, sku: product.sku, quantity })) }),
      });
      const data = await response.json().catch(() => null);
      if (transfer && response.ok && data?.id) {
        const products = items.map(({product,quantity}) => quantity + " × " + product.name + " (" + product.sku + ")");
        const reservation = { ...data, products, shipping, payment:"pending" };
        setReceipt(reservation);
        try { sessionStorage.setItem(storageKey, JSON.stringify(reservation)); } catch { /* Sigue visible en el carrito. */ }
        ref.current = "";
        clearCart();
        setPaying(false);
        return;
      }
      if (!response.ok || typeof data?.url !== "string") throw new Error(typeof data?.error === "string" ? data.error : "No pudimos iniciar el pago.");
      if (live && data.order) {
        setReservations(saveOrder(data.order,{order:data.order,order_number:data.order_number,token:data.token,expires:data.expires,total:subtotal,mode:delivery,lines}));
        try { sessionStorage.setItem("mp-checkout",JSON.stringify({order:data.order,cart:localStorage.getItem("bulonera-cart")})); } catch {}
      }
      window.location.assign(data.url);
    } catch (error) {
      setPaymentError(error instanceof Error ? error.message : "No pudimos iniciar el pago.");
      setPaying(false);
    }
  }

  if (!isOpen) return null;

  const orderText = [
    "Hola, quiero consultar por este pedido:",
    ...items.map((line) => `- ${line.quantity} x ${line.product.name} (${formatCurrency(line.product.price)} c/u)`),
    `Subtotal: ${formatCurrency(subtotal)}`,
    `Total por transferencia: ${formatCurrency(transferTotal)}`,
    shipping ? "Envío a coordinar después del pago." : "Retiro en el local",
  ].join("\n");
  const checkoutUrl = `https://wa.me/5492634564130?text=${encodeURIComponent(orderText)}`;

  return (
    <>
      <div className="cart-overlay" onClick={closeCart} />
      <aside className="cart-drawer" aria-label="Carrito">
        <div className="cart-head">
          <h3>
            <ShoppingCart size={20} /> Mi Carrito
          </h3>
          <button className="icon-button" onClick={closeCart} aria-label="Cerrar carrito">
            <X />
          </button>
        </div>

        <div className="cart-scroll">
        {reservations.length > 0 && <div style={{padding:"0 16px"}}>
          {pending && <PendingCheckout key={pending.order} reservation={pending} onChange={state=>{
            setReservations(saveOrder(pending.order));
            if (state !== "cancelled" && state !== "timeout") window.location.assign("/compra/resultado?" + new URLSearchParams({order:pending.order,token:pending.token}));
            else setPaymentError("");
          }} />}
          {pending && <a className="cart-consult" href={"/compra/resultado?" + new URLSearchParams({order:pending.order,token:pending.token})}>Consultar estado del pedido</a>}
          {reservations.filter(o=>o!==pending && o.expires>Date.now()).map(o=>
            <a key={o.order} className="cart-consult" href={"/compra/resultado?" + new URLSearchParams({order:o.order,token:o.token})}>
              Ver compra pendiente de {formatCurrency(o.total)}
            </a>)}
        </div>}
        {receipt && <section className="card" style={{padding:18, overflowWrap:"anywhere"}} role="status">
          <h3>{receipt.payment === "paid" ? "¡Gracias por tu compra! Pago confirmado" : receipt.payment === "pending" ? "Reserva pendiente de transferencia" : "Reserva vencida o cancelada"}</h3>
          <p>Pedido {orderLabel(receipt.id, receipt.order_number)}</p>
          {receipt.payment === "pending" && (Date.parse(receipt.expires) > Date.now() ? <>
            <p>Transferí {formatCurrency(receipt.total)} por los productos. Verificá el titular antes de confirmar.</p>
            {receipt.account.split(" · ").map((part,index) => <div key={index}><strong>{part}</strong></div>)}
            <p>Reserva de 24 horas hábiles. Vence el {new Date(receipt.expires).toLocaleString("es-AR", { timeZone: "America/Argentina/Mendoza" })} (hora argentina). Conservá estos datos. Una vez acreditado el pago coordinamos la entrega.</p>
          </> : <p>El plazo terminó. Consultá el estado antes de transferir.</p>)}
          {receipt.tracking && <p>Seguimiento · {receipt.tracking}</p>}
          {receipt.payment === "paid" || (receipt.payment === "pending" && Date.parse(receipt.expires) > Date.now()) ?
            <OrderWhatsApp order={orderLabel(receipt.id, receipt.order_number)} total={receipt.total} shipping={receipt.shipping} method="Transferencia bancaria"
              pending={receipt.payment === "pending"} products={receipt.products ?? receipt.message?.split("\n").slice(2) ?? []} />
            : <a className="button-outline" target="_blank" rel="noreferrer" href={"https://wa.me/5492634564130?text=" + encodeURIComponent("Hola, quiero consultar por el pedido " + receipt.id)}>Consultar pedido por WhatsApp</a>}
          <button className="button-outline" onClick={() => checkReceipt(receipt)}>Consultar estado del pedido</button>
          <button className="button-outline" onClick={() => { setReceipt(undefined); sessionStorage.removeItem(storageKey); }}>Cerrar comprobante</button>
          {!items.length && paymentError && <p role="alert">{paymentError}</p>}
        </section>}
        <div className="cart-items">
          {items.length === 0 ? receipt ? null : (
            <div className="card" style={{ textAlign: "center" }}>
              <ShoppingCart size={48} />
              <p>Tu carrito está vacío.</p>
            </div>
          ) : (
            items.map((line) => (
              <article className="cart-item" key={line.product.id}>
                <img src={line.product.image} alt={line.product.name} />
                <div>
                  <h4 style={{ fontSize: 14 }}>{line.product.name}</h4>
                  <strong className="transfer">{formatCurrency(line.product.price)}</strong>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
                    <div className="qty">
                      <button disabled={paying} onClick={() => updateQuantity(line.product.id, line.quantity - 1)} aria-label="Restar unidad">
                        <Minus size={14} />
                      </button>
                      <span>{line.quantity}</span>
                      <button disabled={paying} onClick={() => updateQuantity(line.product.id, line.quantity + 1)} aria-label="Sumar unidad">
                        <Plus size={14} />
                      </button>
                    </div>
                    <button className="icon-button" disabled={paying} onClick={() => removeItem(line.product.id)} aria-label="Quitar producto">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>

        <div className="cart-foot" hidden={!!pending || (!!receipt && !items.length)}>
          {items.length > 0 && <div className="cart-delivery">
            <label>Forma de entrega
              <select value={delivery} disabled={paying} onChange={event => setDelivery(event.target.value)}>
                <option value="pickup">Retiro en el local · Gratis</option>
                <option value="shipping">Envío a coordinar</option>
              </select>
            </label>
            {shipping && <small>El envío se paga aparte. Después de la compra coordinamos por WhatsApp con Andreani o Correo Argentino.</small>}
            {(transfers || mp) && <>
              <label>Nombre y apellido<input autoComplete="name" disabled={paying} maxLength={90} value={name} onChange={e => setName(e.target.value)} /></label>
              <label>WhatsApp con código de área<input type="tel" autoComplete="tel" disabled={paying} maxLength={15} placeholder="5492634564130" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g,""))} /></label>
            </>}
          </div>}
          {items.length > 0 && <>
            {loadingMethods ? <p role="status">Consultando medios de pago…</p> : mp || transfers ? <>
              <fieldset className="cart-payment" disabled={paying}>
                <legend>Forma de pago</legend>
                {mp && <label>
                  <input type="radio" name="cart-payment" checked={!transfer} onChange={() => { setMethod("mp"); setPaymentError(""); }} />
                  <span>Mercado Pago<small>Tarjetas o saldo disponible</small></span>
                  <strong>{formatCurrency(subtotal)}</strong>
                </label>}
                {transfers && <label>
                  <input type="radio" name="cart-payment" checked={transfer} onChange={() => { setMethod("transfer"); setPaymentError(""); }} />
                  <span>Transferencia<small>{transferTotal < subtotal ? "Ahorrás " + formatCurrency(subtotal-transferTotal) : "Directa al CVU"}</small></span>
                  <strong>{formatCurrency(transferTotal)}</strong>
                </label>}
              </fieldset>
              <p className="cart-payment-note" aria-live="polite">{transfer
                ? "Al confirmar, vas a ver el CVU y hasta cuándo podés transferir."
                : live ? "Tenés 30 minutos para pagar en Mercado Pago." : "Pago de prueba · Envío o retiro a coordinar, sin costo de envío incluido."}</p>
            </> : <div>Subtotal <strong>{formatCurrency(subtotal)}</strong></div>}
            <a className="cart-consult" href={checkoutUrl} target="_blank" rel="noreferrer">
              <MessageCircle size={16} /> Consultar pedido por WhatsApp
            </a>
            <button className="cart-clear" disabled={paying} onClick={clearCart}>Vaciar carrito</button>
          </>}
        </div>
        </div>
        {!pending && items.length > 0 && !loadingMethods && (mp || transfers) && <div className="cart-confirm">
          {paymentError && <p role="alert">{paymentError}</p>}
          <div aria-live="polite"><span>{shipping ? "Total sin envío" : "Total a pagar"}</span><strong>{formatCurrency(transfer ? transferTotal : subtotal)}</strong></div>
          <button className="button cart-buy" disabled={paying} aria-busy={paying} onClick={checkout}>
            {transfer ? paying ? "Reservando…" : "Comprar por transferencia" : paying ? "Redirigiendo a Mercado Pago…" : live ? "Pagar con Mercado Pago" : "Ir a Mercado Pago (prueba)"}
          </button>
        </div>}
      </aside>
    </>
  );
}
