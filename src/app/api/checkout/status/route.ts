import { NextResponse } from "next/server";
import { canRetryPayment, closePreference, confirmPayment, paymentConfig } from "@/lib/mercadopago";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const { db, origin, live, token: accessToken } = paymentConfig();
    if (request.headers.get("origin") !== origin) return new NextResponse(null, { status: 403 });
    const { order, token, paymentId, action } = await request.json();
    if (typeof order !== "string" || typeof token !== "string" || order.length !== 36 || token.length !== 36) return new NextResponse(null, { status: 400 });
    if (live) {
      const read = () => db.from("transfer_orders").select("order_number,mp_method,mp_installments,payment,total,items,contact,mp_issue,mp_preference,mp_url,expires_at").not("mp_seller","is",null).eq("id",order).eq("status_token",token).maybeSingle();
      let result = await read();
      if (result.error) throw result.error;
      if (!result.data) return new NextResponse(null,{status:404});
      let reported = "";
      if (paymentId && result.data.payment === "pending") {
        if (typeof paymentId !== "string" || !/^\d{1,30}$/.test(paymentId)) return new NextResponse(null,{status:400});
        reported = await confirmPayment(paymentId,order);
        result = await read();
      }
      const available = (r:typeof result.data | null) => r && r.payment === "pending" && !r.mp_issue && r.mp_preference && r.mp_url && Date.parse(r.expires_at)>Date.now();
      if ((action === "cancel" || action === "resume") && available(result.data)) {
        if (!await canRetryPayment(accessToken,order)) {
          return NextResponse.json({error:"Mercado Pago registra un pago o está verificándolo. Consultá el estado antes de continuar."},{status:409});
        }
        if (action === "cancel") {
          await closePreference(accessToken,result.data!.mp_preference,order);
          if (!await canRetryPayment(accessToken,order)) return NextResponse.json({error:"Hay un pago en revisión. Consultá el estado."},{status:409});
          const {error} = await db.rpc("cancel_live_mp",{ref:order,status_key:token});
          if (error) throw error;
        }
        result = await read();
        if (action === "resume" && available(result.data)) {
          return NextResponse.json({url:result.data!.mp_url},{headers:{"Cache-Control":"no-store"}});
        }
      }
      const row = result.data;
      if (!row) throw new Error("Pedido no disponible");
      const status = row.mp_issue ? "review" : row.payment === "pending" && Date.parse(row.expires_at)<=Date.now() ? "expired" : row.payment;
      const retry = available(row) && (!reported || ["rejected","cancelled"].includes(reported));
      return NextResponse.json({status,order_number:row.order_number,
        ...(status === "paid" ? {method:row.mp_method,installments:row.mp_installments} : {}),total:row.total,live:true,mode:row.contact.mode,
        ...(retry ? {expires:Date.parse(row.expires_at),lines:row.items.map((i:{id:string;quantity:number})=>[i.id,i.quantity])} : {}),
        products:row.items.map((i:{title:string;quantity:number;sku:string})=>i.quantity+" × "+i.title+" ("+i.sku+")")
      },{headers:{"Cache-Control":"no-store"}});
    }
    const { data, error } = await db.from("mercadopago_checkouts").select("status,total,items").eq("id", order).eq("status_token", token).maybeSingle();
    if (error) throw error;
    if (!data) return new NextResponse(null, { status: 404 });
    const summary = data.items?.[0]?.contact ? { mode: data.items[0].contact.mode,
      products: data.items.map((item: {title:string;quantity:number}) => item.quantity + " × " + item.title) } : {};
    if (data.status !== "paid" && paymentId) {
      if (typeof paymentId !== "string" || !/^\d{1,30}$/.test(paymentId)) return new NextResponse(null, { status: 400 });
      const paymentStatus = await confirmPayment(paymentId, order);
      return NextResponse.json({ status: paymentStatus === "approved" ? "paid" : paymentStatus, total: data.total, ...summary }, { headers: { "Cache-Control": "no-store" } });
    }
    return NextResponse.json({status:data.status,total:data.total,...summary}, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "No pudimos verificar el pago. Conservá el número de pedido y consultanos." }, { status: 503 });
  }
}
