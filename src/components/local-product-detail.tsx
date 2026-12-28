"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MessageCircle, Truck } from "lucide-react";
import { draftImages, draftToProduct, readLocalDrafts } from "@/lib/local-products";
import { ProductPurchase } from "@/components/product-purchase";
import { ProductGallery } from "@/components/product-gallery";

export function LocalProductDetail({ id }: { id: string }) {
  const [ready, setReady] = useState(false);
  const draft = ready ? readLocalDrafts().find((item) => item.id === id && item.published) : undefined;
  useEffect(() => setReady(true), []);
  if (!ready) return <div className="card empty-state"><p>Cargando producto…</p></div>;
  if (!draft) return <div className="card empty-state"><h1>Producto no disponible</h1><p>Puede estar todavía en borrador o haber sido eliminado.</p><Link className="button" href="/tienda">Volver a la tienda</Link></div>;
  const product = draftToProduct(draft);
  const images = draftImages(draft);
  return <>
    <p><Link className="link" href="/tienda"><ArrowLeft size={16} /> Volver a la tienda</Link></p>
    <section className="product-layout">
      <ProductGallery name={product.name} images={images.length ? images : [product.image]} />
      <div>
        <h1 style={{ fontSize: 38 }}>{product.name}</h1>
        <p style={{ color: "#737373" }}>SKU: {product.sku} | Marca: {product.brand}</p>
        <div className="buy-box"><ProductPurchase product={product} /></div>
        <div className="card" style={{ marginTop: 18 }}>
          <h3><Truck size={18} /> Envíos a todo el país</h3>
          <p>Retiro gratis en el local. El envío se paga aparte y se coordina por WhatsApp con Andreani o Correo Argentino después de la compra.</p>
          <a className="button-muted" href="https://wa.me/5492634564130"><MessageCircle size={18} /> Consultar disponibilidad</a>
        </div>
      </div>
    </section>
    {product.description && (
      <section className="section">
        <div className="section-head"><div><span className="eyebrow">Sobre este producto</span><h2>Descripción</h2></div></div>
        <p style={{ whiteSpace: "pre-wrap" }}>{product.description}</p>
      </section>
    )}
    {Object.keys(product.specs).length ? (
      <section className="section">
        <div className="section-head"><div><span className="eyebrow">Ficha técnica</span><h2>Especificaciones</h2></div></div>
        <table className="table"><tbody>{Object.entries(product.specs).map(([key, value]) => <tr key={key}><th>{key}</th><td>{value}</td></tr>)}</tbody></table>
      </section>
    ) : null}
  </>;
}
