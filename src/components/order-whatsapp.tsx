import { MessageCircle } from "lucide-react";
import { formatCurrency } from "@/lib/format";

type Props = {
  order: string;
  products: string[];
  total: number;
  shipping: boolean;
  method: "Mercado Pago" | "transferencia";
  pending?: boolean;
  test?: boolean;
};

export function OrderWhatsApp({ order, products, total, shipping, method, pending, test }: Props) {
  const delivery = shipping ? "envío" : "retiro";
  const message = [
    test ? "PRUEBA · No despachar" : "",
    pending ? "¡Hola! Quiero enviar el comprobante de mi transferencia." :
      "¡Hola! Ya pagué mi compra por " + method + " y quiero coordinar el " + delivery + ".",
    "Pedido: " + order,
    "Total de productos: " + formatCurrency(total),
    ...products.map(product => "• " + product),
    pending ? (shipping ? "Elegí envío a coordinar." : "Elegí retiro en el local.") :
      shipping ? "¿Me indican las opciones de envío y sus costos?" : "¿Cuándo puedo pasar a retirar el pedido por el local?",
  ].filter(Boolean).join("\n");

  return <div className="order-whatsapp">
    <a className="button" href={"https://wa.me/5492634564130?text=" + encodeURIComponent(message)} target="_blank" rel="noopener noreferrer">
      <MessageCircle size={19} aria-hidden="true" />
      {pending ? "Enviar comprobante por WhatsApp" : "Coordinar " + delivery + " por WhatsApp"}
    </a>
    <small>{pending ? "Adjuntá el comprobante en el chat antes de enviar el mensaje." : "El mensaje incluye tu pedido. Podés editarlo antes de enviarlo."}</small>
  </div>;
}
