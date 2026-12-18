"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { OrderWhatsApp } from "@/components/order-whatsapp";
import { PendingCheckout, saveOrder, type Pending } from "@/components/pending-checkout";

import { orderLabel } from "@/lib/order-display";

export function PaymentResult() {
  const params = useSearchParams();
  const order = params.get("order");
  const token = params.get("token");
  const paymentId = params.get("payment_id") ?? params.get("collection_id");
  const [message, setMessage] = useState("Verificando el pago con Mercado Pago…");
  const [reference,setReference] = useState<{order:string; number?:number}>();
  const [coordination, setCoordination] = useState<{order:string; method:string; installments?:number; shipping:boolean; total:number; products:string[]; test:boolean}>();
  const [attempt, setAttempt] = useState(0);
  const [pending,setPending] = useState<Pending>();
  useEffect(() => {
    const controller = new AbortController();
    setCoordination(undefined);
    setPending(undefined);
    if (!order || !token) { setMessage("Faltan los datos del pedido. Consultanos si necesitás ayuda."); return; }
    fetch("/api/checkout/status", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order, token, paymentId: paymentId && paymentId !== "null" ? paymentId : undefined }), signal: controller.signal,
    }).then(async (response) => {
      const data = await response.json().catch(() => null);
      if (!response.ok || typeof data?.status !== "string") throw new Error(typeof data?.error === "string" ? data.error : "No pudimos verificar el pedido.");
      if (controller.signal.aborted) return;
      setReference({order,number:data.order_number});
      if (data.status === "paid" && ["shipping","pickup"].includes(data.mode)) {
        setCoordination({order, method:data.method || "Mercado Pago", installments:data.installments, shipping:data.mode === "shipping", total:data.total, products:data.products ?? [], test:!data.live});
      }
      if (data.live) {
        if (data.status === "pending" && data.expires > Date.now() && data.lines) {
          const reservation = {order,order_number:data.order_number,token,total:data.total,mode:data.mode,expires:data.expires,lines:data.lines};
          saveOrder(order,reservation);
          setPending(reservation);
          setMessage("Todavía no recibimos la confirmación de pago. Si ya pagaste, consultá el estado.");
          return;
        }
        saveOrder(order);
        if (data.status === "paid") {
          try {
            const snapshot = JSON.parse(sessionStorage.getItem("mp-checkout") || "null");
            if (snapshot?.order === order && snapshot.cart === localStorage.getItem("bulonera-cart")) {
              localStorage.removeItem("bulonera-cart");
              sessionStorage.removeItem("mp-checkout");
            }
          } catch {}
          setMessage("¡Gracias por tu compra! Mercado Pago confirmó el pago.");
        } else if (data.status === "cancelled") {
          setMessage("Compra cancelada. Liberamos la reserva y conservamos tu carrito.");
        } else if (data.status === "expired") {
          setMessage("La reserva venció. Si no pagaste, podés volver a comprar desde la tienda. Si pagaste, consultanos antes de volver a pagar.");
        } else if (data.status === "review") {
          setMessage("Necesitamos revisar el pedido. Si abonaste, no vuelvas a pagar. Contactanos con el número de pedido.");
        } else if (["rejected","cancelled"].includes(data.status)) {
          setMessage("El pago no se completó. La reserva se libera a los 30 minutos de iniciar la compra.");
        } else setMessage("Estamos esperando la confirmación de Mercado Pago. Consultá el estado antes de volver a pagar.");
        return;
      }
      setMessage(data.status === "paid" ? "Pago de prueba confirmado. Tu pedido quedó registrado." : ["rejected", "cancelled"].includes(data.status) ? "El pago no se completó. Podés volver a intentarlo desde el carrito." : "Tu pago todavía está pendiente de confirmación. Podés volver a consultar en unos instantes.");
    }).catch((error) => { if (!controller.signal.aborted) {
      setReference(previous => previous?.order === order ? previous : {order});
      setMessage(error.message || "No pudimos verificar el pago.");
    } });
    return () => controller.abort();
  }, [order, token, paymentId, attempt]);
  const label = order && reference?.order === order ? orderLabel(order, reference.number) : null;
  return <div style={{ margin: "24px 0" }}>
    <p role="status">{message}</p>
    {pending && pending.order===order && <PendingCheckout reservation={pending} onChange={()=>setAttempt(v=>v+1)} />}
    {label && !pending ? <p style={{overflowWrap:"anywhere"}}>Pedido <strong>{label}</strong></p> : null}
    {label && coordination && coordination.order === order && <OrderWhatsApp {...coordination} order={label} />}
    {process.env.NEXT_PUBLIC_MP_PRODUCTION === "true" ? <p>El envío se coordina por WhatsApp y se abona aparte. El retiro en el local es gratuito.</p> : <p>Entorno de pruebas. El envío o retiro se coordina por WhatsApp; no se cobra envío en este checkout.</p>}
    <button className="button-outline" onClick={() => {
      setMessage("Verificando el pago con Mercado Pago…");
      setAttempt((value) => value + 1);
    }}>Consultar estado</button>
  </div>;
}
