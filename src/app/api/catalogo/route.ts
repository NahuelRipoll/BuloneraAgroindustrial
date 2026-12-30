import { NextResponse } from "next/server";
import { createSupabaseBrowserClient, hasSupabaseConfig } from "@/lib/supabase";

type CatalogItem = { id: string; slug: string; name: string; sku: string; brand: string; image: string; price: number };
type ImageRow = { storage_path: string | null; external_url: string | null; position: number };
type ProductRow = { id: string; slug: string; name: string; sku: string; brand: string; price: number | string; product_images: ImageRow[] };

export async function GET() {
  if (!hasSupabaseConfig()) return NextResponse.json([]);
  try {
    const supabase = createSupabaseBrowserClient();
    const { data, error } = await supabase
      .from("products")
      .select("id,slug,name,sku,brand,price,product_images(storage_path,external_url,position)")
      .eq("published", true)
      .order("name");
    if (error || !data) return NextResponse.json([]);
    const items: CatalogItem[] = (data as unknown as ProductRow[]).map((row) => {
      const images = [...(row.product_images || [])].sort((a, b) => a.position - b.position);
      const first = images[0];
      const image = first?.external_url
        || (first?.storage_path ? supabase.storage.from("product-images").getPublicUrl(first.storage_path).data.publicUrl : "")
        || "/imagenes/producto-sin-foto.svg";
      return { id: row.id, slug: row.slug, name: row.name, sku: row.sku, brand: row.brand, image, price: Number(row.price) };
    });
    return NextResponse.json(items, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" },
    });
  } catch {
    return NextResponse.json([]);
  }
}
