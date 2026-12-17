import { createHmac, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

export function paymentConfig() {
  const live = process.env.VERCEL_ENV === "production" && process.env.MP_LIVE === "true";
  if (!live && (process.env.VERCEL_ENV === "production" || process.env.VERCEL_GIT_COMMIT_REF === "master" || process.env.NEXT_PUBLIC_MERCADOPAGO_ENABLED !== "true")) throw new Error("Pagos deshabilitados");
  const token = live ? process.env.MERCADO_PAGO_ACCESS_TOKEN : process.env.MERCADOPAGO_ACCESS_TOKEN;
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const appUrl = new URL(process.env.APP_URL || "http://invalid.local");
  if (!token || !secret || !url || !key || appUrl.protocol !== "https:") throw new Error("Configuración de pagos incompleta");
  if (live && (!token.startsWith("APP_USR-") || !process.env.MP_SELLER_DOCUMENT || appUrl.origin !== "https://www.bagroindustrial.com")) throw new Error("Configuración de producción incompleta");
  return { live, token, secret, origin: appUrl.origin, db: createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) };
}

export async function liveSeller(token: string) {
  const seller = await mercadoPago<{id:number; tags?:string[]; identification?:{number?:string}}>(token,"/users/me");
  const document = String(seller.identification?.number ?? "").replace(/\D/g,"");
  if (seller.tags?.includes("test_user")) throw new Error("seller_test");
  if (!Number.isSafeInteger(seller.id) || String(seller.id) !== process.env.MP_SELLER_ID)
    throw new Error("seller_id");
  // El endpoint puede omitir o enmascarar el documento. Si devuelve un CUIT completo debe coincidir.
  if (document.length === 11 && document !== process.env.MP_SELLER_DOCUMENT)
    throw new Error("seller_document");
  return seller;
}

export async function mercadoPago<T>(token: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(`https://api.mercadopago.com${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {}),
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`Mercado Pago respondió ${response.status}`);
  return response.json();
}

export function validSignature(id: string, requestId: string, signature: string, secret: string) {
  const parts = Object.fromEntries(signature.split(",").map((part) => part.trim().split("=")));
  if (!parts.ts || !/^\d+$/.test(parts.ts) || !/^[a-f0-9]{64}$/i.test(parts.v1 ?? "") || !requestId) return false;
  const expected = createHmac("sha256", secret).update(`id:${id.toLowerCase()};request-id:${requestId};ts:${parts.ts};`).digest();
  return timingSafeEqual(expected, Buffer.from(parts.v1, "hex"));
}

export type Payment = { id: number; status: string; external_reference: string; transaction_amount: number; currency_id: string; live_mode: boolean; collector_id: number; payer?: { id?: number | string } };

export async function confirmPayment(paymentId: string, expectedOrderId?: string) {
  const { token, db, live } = paymentConfig();
  const payment = await mercadoPago<Payment>(token, `/v1/payments/${encodeURIComponent(paymentId)}`);
  if (expectedOrderId && payment.external_reference !== expectedOrderId) throw new Error("El pago no corresponde al pedido");
  // Checkout Pro puede devolver live_mode=true con cuentas de prueba.
  // Admitirlo únicamente con vendedor test_user y el comprador de prueba configurado.
  if (live) {
    if (payment.live_mode !== true || String(payment.id) !== paymentId || String(payment.collector_id) !== process.env.MP_SELLER_ID) throw new Error("Pago inválido en producción");
  } else if (payment.live_mode !== false) {
    const buyerId = process.env.MERCADOPAGO_TEST_BUYER_ID;
    if (!buyerId || !/^\d+$/.test(buyerId) || String(payment.payer?.id) !== buyerId) throw new Error("Se rechazó un pago real o no verificable en el entorno de pruebas");
    const seller = await mercadoPago<{ id: number; tags?: string[] }>(token, "/users/me");
    if (!seller.tags?.includes("test_user") || String(seller.id) !== String(payment.collector_id)) throw new Error("Se rechazó un pago real o de otro vendedor en el entorno de pruebas");
  }
  if (payment.status !== "approved" && !(live && ["refunded","charged_back","in_mediation"].includes(payment.status))) return payment.status;
  if (String(payment.id) !== paymentId || !Number.isSafeInteger(payment.id) || payment.id <= 0
      || typeof payment.external_reference !== "string" || !payment.external_reference.trim()
      || !Number.isFinite(payment.transaction_amount) || payment.transaction_amount <= 0
      || payment.currency_id !== "ARS" || !Number.isSafeInteger(payment.collector_id) || payment.collector_id <= 0) {
    throw new Error("Datos de pago inválidos");
  }
  const { error } = await db.rpc(live ? "record_live_mp_payment" : "confirm_test_mercadopago_payment", {
    ...(live ? {p_status:payment.status} : {}),
    p_order_id: payment.external_reference,
    p_payment_id: String(payment.id),
    p_amount: payment.transaction_amount,
    p_currency: payment.currency_id,
    p_collector_id: String(payment.collector_id),
  });
  if (error) throw new Error("No se pudo confirmar el pedido");
  return payment.status;
}
