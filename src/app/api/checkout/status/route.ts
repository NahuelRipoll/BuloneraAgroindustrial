import { NextResponse } from "next/server";
import { confirmPayment, paymentConfig } from "@/lib/mercadopago";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const { db, origin, live } = paymentConfig();
    if (request.headers.get("origin") !== origin) return new NextResponse(null, { status: 403 });
    const { order, token, paymentId } = await request.json();
    if (typeof order !== "string" || typeof token !== "string" || order.length !== 36 || token.length !== 36) return new NextResponse(null, { status: 400 });
    if (live) {
      const read = () => db.from("transfer_orders").select("payment,total,items,contact,mp_issue").not("mp_seller","is",null).eq("id",order).eq("status_token",token).maybeSingle();
      let result = await read();
      if (result.error) throw result.error;
      if (!result.data) return new NextResponse(null,{status:404});
      let reported = "";
      if (paymentId && result.data.payment !== "paid") {
        if (typeof paymentId !== "string" || !/^\d{1,30}$/.test(paymentId)) return new NextResponse(null,{status:400});
        reported = await confirmPayment(paymentId,order);
        result = await read();
      }
      const row = result.data;
      if (!row) throw new Error("Pedido no disponible");
      const status = row.mp_issue ? "review" : row.payment === "pending" && ["rejected","cancelled"].includes(reported) ? reported : row.payment;
      return NextResponse.json({status,total:row.total,live:true,mode:row.contact.mode,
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
