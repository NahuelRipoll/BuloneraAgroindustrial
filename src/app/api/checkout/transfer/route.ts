import { createClient } from "@supabase/supabase-js";
import { createHmac } from "node:crypto";
import { orderContact } from "@/lib/order-contact";

const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
const fail = (error: string, status: number) => Response.json({ error }, { status });

async function accountDetails() {
  if (process.env.TRANSFER_ACCOUNT) return process.env.TRANSFER_ACCOUNT;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  const db = createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data} = await db.from("transfer_settings").select("account").eq("id",1).maybeSingle();
  return data?.account as string | undefined;
}

export async function GET() {
  const enabled = process.env.NEXT_PUBLIC_TRANSFERS_ENABLED === "true" && !!process.env.APP_URL && !!(await accountDetails());
  return Response.json({enabled},{headers:{"Cache-Control":"no-store"}});
}

export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (process.env.NEXT_PUBLIC_TRANSFERS_ENABLED !== "true" || !url || !key || !process.env.APP_URL)
    return fail("Transferencias no disponibles.", 503);
  if (request.headers.get("origin") !== new URL(process.env.APP_URL).origin) return fail("Origen inválido.", 403);
  const raw = await request.text();
  if (raw.length > 16000) return fail("Pedido demasiado grande.", 400);
  let body;
  try { body = JSON.parse(raw); } catch { return fail("Pedido inválido.",400); }
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  if (body?.token && uuid.test(body.token) && uuid.test(body.ref)) {
    const {data} = await db.from("transfer_orders").select("order_number,payment,delivery,tracking,expires_at").eq("id",body.ref).eq("status_token",body.token).maybeSingle();
    return data ? Response.json(data,{ headers: { "Cache-Control":"no-store" } }) : fail("No pudimos verificar el pedido.",404);
  }
  const buyer = orderContact(body?.contact);
  const account = await accountDetails();
  if (!account) return fail("Transferencias no disponibles.",503);
  const lines = body?.items;
  if (!buyer || typeof body.ref !== "string" || !uuid.test(body.ref) || !Number.isFinite(body.total) || body.total <= 0 ||
      !Array.isArray(lines) || !lines.length || lines.length > 50 ||
      lines.some(line => typeof line?.id !== "string" || ![36,73].includes(line.id.length) || !uuid.test(line.id.slice(0,36)) ||
        (line.id.length === 73 && (line.id[36] !== "-" || !uuid.test(line.id.slice(37)))) ||
        typeof line.sku !== "string" || line.sku.length > 100 || !Number.isSafeInteger(line.quantity) || line.quantity < 1 || line.quantity > 10000) ||
      new Set(lines.map(line => line.id.toLowerCase())).size !== lines.length)
    return fail("Revisá el contacto, los productos y las cantidades.", 400);
  const ip = request.headers.get("x-vercel-forwarded-for") || request.headers.get("x-forwarded-for") || "local";
  const source = createHmac("sha256",key).update(ip.split(",")[0].trim()).digest("hex");
  const { data, error } = await db.rpc("reserve_transfer", {
    ref: body.ref, buyer: {...buyer,source}, expected: body.total,
    lines: lines.map(({id, sku, quantity}) => ({id, sku, quantity})),
  }).single<{order_number:number;id:string; total:number; expires_at:string; status_token:string}>();
  if (error?.message === "Límite temporal") return fail("Demasiadas reservas. Consultanos por WhatsApp.",429);
  if (error || !data) return fail(error?.message === "Reserva pendiente" ?
    "Ya tenés una reserva pendiente. Consultanos por WhatsApp." : "No pudimos reservar. Revisá los precios y el stock o consultanos.", 409);
  return Response.json({ order_number:data.order_number, id: data.id, token:data.status_token, total: data.total, expires: data.expires_at, account }, { headers: { "Cache-Control": "no-store" } });
}
