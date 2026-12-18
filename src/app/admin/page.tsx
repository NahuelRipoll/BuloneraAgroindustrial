import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ChevronRight, CreditCard, Package, PackagePlus, RefreshCw } from "lucide-react";
import { OrderCount } from "@/components/order-count";
import { AdminAuthGate } from "@/components/admin-auth-gate";

export const metadata: Metadata = { title: "Panel de administración | Bulonera Agroindustrial" };

export default function AdminPage() {
  return <main className="admin-page"><div className="container">
    <Link className="link admin-back" href="/"><ArrowLeft size={16} /> Volver al sitio</Link>
    <div className="admin-title"><span className="eyebrow">Administración</span><h1>Panel general</h1><p>Gestioná el catálogo y el contenido comercial de la tienda desde un solo lugar.</p></div>
    <AdminAuthGate>
      <section className="admin-dashboard-grid main-actions">
        {([
          ["productos/alta", PackagePlus, "Cargar productos", "Creá un artículo o importá desde Flexxus."],
          ["productos/actualizar", RefreshCw, "Actualizar precios y stock", "Subí una lista o corregí valores a mano."],
          ["productos/catalogo", Package, "Administrar catálogo", "Buscá, editá y publicá artículos."],
          ["pedidos", CreditCard, "Pedidos y entregas", "Revisá pagos y coordiná envíos y retiros."],
        ] as const).map(([path, Icon, title, description]) =>
          <Link key={path} href={`/admin/${path}`} className="admin-module-card">
            <div className="admin-module-icon"><Icon size={28}/></div>
            <div><h2>{title}</h2><p>{description}</p>{path === "pedidos" && <OrderCount/>}</div>
            <ChevronRight className="admin-module-arrow"/>
          </Link>)}
      </section>
      <details className="admin-more"><summary>Más herramientas</summary><nav>
        <Link href="/admin/productos/ofertas">Ofertas</Link>
        <Link href="/admin/productos/fotos">Fotos por código</Link>
        <Link href="/admin/analiticas">Analíticas</Link>
        <Link href="/admin/respaldos">Respaldos</Link>
        <Link href="/admin/nosotros">Contenido del sitio</Link>
      </nav></details>
    </AdminAuthGate>
  </div></main>;
}
