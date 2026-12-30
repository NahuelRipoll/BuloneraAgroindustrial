import { NextResponse } from "next/server";
import { createSupabaseBrowserClient, hasSupabaseConfig } from "@/lib/supabase";

type Suggestion = { id: string; slug: string; name: string; image: string; price: number };

type ImageRow = { storage_path: string | null; external_url: string | null; position: number };

type SuggestionRow = { id: string; slug: string; name: string; price: number | string; product_images: ImageRow[] };

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const raw = searchParams.get("q")?.trim() ?? "";
  // Mínimo 2 caracteres para buscar
  if (raw.length < 2) return NextResponse.json([]);
  // Strips ilike wildcards (%, _), backslash, and PostgREST or() structural chars (, ( ))
  const q = raw.replace(/[%_\\,()]/g, " ").trim();
  if (q.length < 2) return NextResponse.json([]);

  if (!hasSupabaseConfig()) return NextResponse.json([]);

  try {
    const supabase = createSupabaseBrowserClient();
    const { data, error } = await supabase
      .from("products")
      .select("id,slug,name,price,product_images(storage_path,external_url,position)")
      .eq("published", true)
      .or(`name.ilike.%${q}%,sku.ilike.%${q}%,brand.ilike.%${q}%`)
      .order("name")
      .limit(5);

    if (error || !data) return NextResponse.json([]);

    const suggestions: Suggestion[] = (data as unknown as SuggestionRow[]).map((row) => {
      const images: ImageRow[] = [...(row.product_images as ImageRow[] || [])].sort((a, b) => a.position - b.position);
      const first = images[0];
      const image = first?.external_url
        || (first?.storage_path ? supabase.storage.from("product-images").getPublicUrl(first.storage_path).data.publicUrl : "")
        || "/imagenes/producto-sin-foto.svg";
      return { id: row.id as string, slug: row.slug as string, name: row.name as string, image, price: Number(row.price) };
    });

    return NextResponse.json(suggestions, {
      headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" },
    });
  } catch {
    return NextResponse.json([]);
  }
}
