import { orderContact } from "@/lib/order-contact";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { liveSeller, mercadoPago, paymentConfig } from "@/lib/mercadopago";
import { createHmac } from "node:crypto";

export const runtime = "nodejs";

export async function GET() {
  try {
    const {live, token} = paymentConfig();
    if (live) await liveSeller(token);
    return NextResponse.json({enabled:live},{headers:{"Cache-Control":"no-store"}});
  } catch (error) {
    const reason = error instanceof Error && error.message.startsWith("seller_") ? error.message :
      error instanceof Error && error.message.startsWith("Mercado Pago respondió") ? "provider" : "configuration";
    return NextResponse.json({enabled:false,reason},{headers:{"Cache-Control":"no-store"}});
  }
}

export async function POST(request: Request) {
  let abortReservation: (() => PromiseLike<unknown>) | undefined;
  try {
    const { token, origin, db, live, secret } = paymentConfig();
    if (request.headers.get("origin") !== origin) return NextResponse.json({ error: "Origen no permitido." }, { status: 403 });
    const raw = await request.text();
    if (raw.length > 16000) return NextResponse.json({ error: "Pedido demasiado grande." }, { status: 400 });
    let body;
    try { body = JSON.parse(raw); } catch { return NextResponse.json({ error: "Pedido inválido." }, { status: 400 }); }
    const contact = orderContact(body?.contact);
    if ((live || body?.contact) && !contact) return NextResponse.json({ error: "Revisá los datos de contacto." }, { status: 400 });
    const lines: { id: string; sku: string; quantity: number }[] = body?.items;
    if (!Array.isArray(lines) || !lines.length || lines.length > 50 || lines.some((line) => !line || typeof line.id !== "string" || typeof line.sku !== "string" || line.sku.length > 100 || !Number.isSafeInteger(line.quantity) || line.quantity < 1 || line.quantity > 10000) || new Set(lines.map((line) => line.id)).size !== lines.length) {
      return NextResponse.json({ error: "Revisá los productos y cantidades del carrito." }, { status: 400 });
    }
    const productIds = lines.map((line) => line.id.slice(0, 36));
    if (productIds.some((id) => !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id))) return NextResponse.json({ error: "Publicá los productos en el catálogo de pruebas antes de pagarlos." }, { status: 409 });
    const seller = live ? await liveSeller(token) : await mercadoPago<{ id: number; tags?: string[] }>(token, "/users/me");
    if (!live && !seller.tags?.includes("test_user")) return NextResponse.json({ error: "Configurá una cuenta vendedora de prueba para continuar." }, { status: 503 });
    const { data: products, error } = await db.from("products").select("id,name,sku,price,stock,featured,offer_price,product_variants(id,sku,price,stock,options)").eq("published", true).in("id", productIds);
    if (error || !products) throw new Error("Catálogo no disponible");
    const items = [];
    for (const line of lines) {
      const product = products.find((p) => p.id === line.id || p.product_variants.some((v) => `${p.id}-${v.id}` === line.id));
      const variant = product?.product_variants.find((v) => `${product.id}-${v.id}` === line.id);
      const sellable = variant ?? product;
      if (!product || !sellable || sellable.sku !== line.sku || (!variant && product.product_variants.length) || sellable.stock < line.quantity) {
        return NextResponse.json({ error: "Un producto cambió o no tiene stock. Actualizá el carrito. Los borradores locales no se pueden pagar." }, { status: 409 });
      }
      const offer = product.featured && Number(product.offer_price) > 0 ? Number(product.offer_price) : null;
      const price = variant ? (offer && Number(product.price) > 0 ? Math.round(Number(variant.price) * offer / Number(product.price)) : Number(variant.price)) : offer ?? Number(product.price);
      if (!Number.isFinite(price) || price <= 0) return NextResponse.json({ error: "Este producto requiere una cotización por WhatsApp." }, { status: 409 });
      items.push({ ...(contact && !items.length ? { contact } : {}), id: line.id, title: `${product.name}${variant ? ` — ${Object.values(variant.options ?? {}).join(" / ")}` : ""}`, quantity: line.quantity, unit_price: price, currency_id: "ARS", product_id: product.id, sku: sellable.sku });
    }
    const total = Math.round(items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0) * 100) / 100;
    const id = randomUUID();
    const statusToken = randomUUID();
    let orderNumber: number | undefined;
    const start = Date.now();
    if (live) {
      if (total !== body.total) return NextResponse.json({error:"El precio cambió. Actualizá el carrito."},{status:409});
      const source = createHmac("sha256",secret).update(request.headers.get("x-vercel-forwarded-for") || request.headers.get("x-forwarded-for") || "local").digest("hex");
      const {error} = await db.rpc("reserve_live_mp",{ref:id,status_key:statusToken,seller:String(seller.id),expected:total,
        buyer:{...contact,source},lines:items.map(({id,sku,quantity})=>({id,sku,quantity}))});
      if (error) return NextResponse.json({error:error.message === "Reserva pendiente"
        ? "Ya hay una reserva pendiente. Volvé al navegador donde iniciaste la compra para retomarla o cancelarla."
        : error.message === "Límite temporal" ? "Alcanzaste el límite de reservas por hora. Consultanos por WhatsApp."
        : "No pudimos reservar. Actualizá el carrito para verificar precios y stock."},{status:409});
      abortReservation = () => db.rpc("abort_live_mp",{ref:id});
    } else {
      const { error: insertError } = await db.from("mercadopago_checkouts").insert({ id, status_token: statusToken, total, items, collector_id: String(seller.id) });
      if (insertError) throw new Error("No se pudo guardar el pedido");
    }
    const back = `${origin}/compra/resultado?order=${id}&token=${statusToken}`;
    const preference = await mercadoPago<{ init_point: string; id:string }>(token, "/checkout/preferences", {
      items: items.map(({ id, title, quantity, unit_price, currency_id }) => ({ id, title, quantity, unit_price, currency_id })),
      external_reference: id,
      back_urls: { success: back, failure: back, pending: back },
      auto_return: "approved",
      notification_url: `${origin}/api/mercadopago/webhook`,
      expires: true,
      ...(live ? {expiration_date_from:new Date(start).toISOString(), payment_methods:{excluded_payment_types:[{id:"ticket"}]}} : {}),
      expiration_date_to: new Date(start + 30 * 60 * 1000).toISOString(),
    });
    const redirect = new URL(preference.init_point);
    if (redirect.protocol !== "https:" || !(redirect.hostname === "mercadopago.com.ar" || redirect.hostname.endsWith(".mercadopago.com.ar"))) throw new Error("URL de pago inválida");
    if (live) {
      if (!preference.id) throw new Error("Falta la preferencia");
      const {data: saved,error} = await db.from("transfer_orders").update({mp_preference:preference.id,mp_url:redirect.href})
        .eq("id",id).eq("payment","pending").select("id,order_number").single();
      orderNumber = saved?.order_number;
      if (error) throw new Error("No se pudo guardar la preferencia");
    }
    return NextResponse.json({ url: redirect.href, ...(live ? {order:id,order_number:orderNumber,token:statusToken,expires:start+1800000} : {}) }, {headers:{"Cache-Control":"no-store"}});
  } catch (error) {
    if (abortReservation) await Promise.resolve(abortReservation()).catch(()=>null);
    console.error("Checkout:", error instanceof Error ? error.message : "Error inesperado");
    return NextResponse.json({ error: "No pudimos iniciar el pago. Probá nuevamente o consultanos por WhatsApp." }, { status: 503 });
  }
}
