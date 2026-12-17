import { NextResponse } from "next/server";
import { confirmPayment, paymentConfig } from "@/lib/mercadopago";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const { db, origin } = paymentConfig();
    if (request.headers.get("origin") !== origin) return new NextResponse(null, { status: 403 });
    const { order, token, paymentId } = await request.json();
    if (typeof order !== "string" || typeof token !== "string" || order.length !== 36 || token.length !== 36) return new NextResponse(null, { status: 400 });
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
