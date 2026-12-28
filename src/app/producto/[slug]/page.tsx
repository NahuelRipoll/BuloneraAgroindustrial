import Link from "next/link";
import { cache } from "react";
import { siteOrigin, storefrontImage } from "@/lib/site";
import { ProductGallery } from "@/components/product-gallery";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle, Truck } from "lucide-react";
import { ProductPurchase } from "@/components/product-purchase";
import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { ProductCard } from "@/components/product-card";
import { CatalogUnavailable } from "@/components/catalog-unavailable";
import { getSupabaseProducts } from "@/lib/supabase-products";

export const dynamic = "force-dynamic";

type ProductProps = { params: Promise<{ slug: string }> };

const loadProduct = cache(async (slug: string) => {
  const catalog = await getSupabaseProducts();
  if (catalog === null) return null;
  const product = catalog.find((item) => item.slug === slug);

  if (!product) {
    notFound();
  }

  const related = catalog.filter((item) => item.id !== product.id).slice(0, 3);
  return { product, related };
});

export async function generateMetadata({ params }: ProductProps) {
  const result = await loadProduct((await params).slug);
  if (!result) return { robots: { index: false } };
  const { product } = result;
  const title = `${product.name} | Bulonera Agroindustrial`;
  const description = [product.brand, product.sku && `Código ${product.sku}`, "Consultá precio y disponibilidad en Maipú, Mendoza."].filter(Boolean).join(" · ");
  const photo = product.images?.[0] || product.image;
  const image = photo && !photo.endsWith(".svg") ? photo : storefrontImage;
  return {
    title, description,
    openGraph: { title, description, locale: "es_AR", images: siteOrigin || image.startsWith("https://") ? [image] : [] },
  };
}

export default async function ProductPage({ params }: ProductProps) {
  const result = await loadProduct((await params).slug);
  if (!result) return <><Header /><CartDrawer /><main className="section container"><CatalogUnavailable /></main><Footer /></>;
  const { product, related } = result;

  return (
    <>
      <Header />
      <CartDrawer />
      <main className="product-page">
        <div className="container">
          <p>
            <Link className="link" href="/#catalogo">
              <ArrowLeft size={16} /> Volver al catálogo
            </Link>
          </p>

          <section className="product-layout">
            <ProductGallery name={product.name} images={product.images?.length ? product.images : [product.image]} />

            <div>
              <h1 style={{ fontSize: 38 }}>{product.name}</h1>
              <p style={{ color: "#737373" }}>SKU: {product.sku} | Marca: {product.brand}</p>

              <div className="buy-box">
                <ProductPurchase product={product} />
              </div>

              <div className="card" style={{ marginTop: 18 }}>
                <h3><Truck size={18} /> Envíos a todo el país</h3>
                <p>Retiro gratis en el local. El envío se paga aparte y se coordina por WhatsApp con Andreani o Correo Argentino después de la compra.</p>
                <a className="button-muted" href="https://wa.me/5492634564130">
                  <MessageCircle size={18} /> Consultar disponibilidad
                </a>
              </div>
            </div>
          </section>

          {product.description && (
            <section className="section">
              <div className="section-head">
                <div>
                  <span className="eyebrow">Sobre este producto</span>
                  <h2>Descripción</h2>
                </div>
              </div>
              <p style={{ whiteSpace: "pre-wrap" }}>{product.description}</p>
            </section>
          )}

          <section className="section">
            <div className="section-head">
              <div>
                <span className="eyebrow">Ficha técnica</span>
                <h2>Especificaciones</h2>
              </div>
            </div>
            <table className="table">
              <tbody>
                {Object.entries(product.specs).map(([key, value]) => (
                  <tr key={key}>
                    <th>{key}</th>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="section">
            <div className="section-head">
              <div>
                <span className="eyebrow">También puede servirte</span>
                <h2>Productos relacionados</h2>
              </div>
            </div>
            <div className="grid grid-3">
              {related.map((item) => (
                <ProductCard product={item} key={item.id} />
              ))}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
