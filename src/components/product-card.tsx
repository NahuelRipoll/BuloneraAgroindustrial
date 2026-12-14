import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import type { Product } from "@/data/products";
import { formatCurrency } from "@/lib/format";
import { availablePrice } from "@/lib/storefront-pricing";
import { ProductThumbnail } from "@/components/product-thumbnail";

export function ProductCard({ product }: { product: Product }) {
  const display = availablePrice(product);

  const href = product.localDraftId ? `/producto/local/${product.localDraftId}` : `/producto/${product.slug}`;
  return (
    <article className={`product-card${product.offerPrice ? " is-offer" : ""}`}>
      <Link href={href} className="product-image">
        {product.offerPrice ? <span className="badge orange">OFERTA</span> : product.badge ? <span className="badge">{product.badge}</span> : null}
        <ProductThumbnail src={product.image} alt={product.name} />
      </Link>
      <div className="product-body">
        <Link href={href} className="product-title">
          {product.name}
        </Link>
        {display ? <div>
          <div className={`product-list-price${display.listPrice ? "" : " empty"}`}>
            {display.listPrice ? formatCurrency(display.listPrice) : "Sin precio anterior"}
          </div>
          <div className={`price${product.offerPrice ? " offer-price" : ""}`}>{product.variants ? "Desde " : ""}{formatCurrency(display.price)}</div>
          <div className="transfer">{formatCurrency(display.transferPrice)} con transferencia</div>
        </div> : <div className="stock-empty">Sin stock por el momento</div>}
        <Link className="button" href={href}>{display ? <><ShoppingCart size={18} /> Comprar</> : "Ver detalle"}</Link>
      </div>
    </article>
  );
}
