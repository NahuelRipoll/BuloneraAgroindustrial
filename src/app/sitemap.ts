import type { MetadataRoute } from "next";
import { getSupabaseProducts } from "@/lib/supabase-products";
import { siteOrigin } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!siteOrigin || process.env.VERCEL_ENV === "preview") return [];
  const products = await getSupabaseProducts();
  if (products === null) throw new Error("Catálogo no disponible para generar el mapa del sitio");
  const paths = ["/", "/tienda", "/asesoramiento", ...products.map(({ slug }) => `/producto/${encodeURIComponent(slug)}`)];
  return paths.map(path => ({ url: siteOrigin + path }));
}
