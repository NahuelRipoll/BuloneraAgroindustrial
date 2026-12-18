"use client";
import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase";

export function OrderCount() {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      const result = await createSupabaseBrowserClient().from("transfer_orders")
        .select("id", { count: "exact", head: true })
        .or("mp_issue.not.is.null,and(payment.eq.pending,mp_seller.is.null),and(payment.eq.paid,delivery.neq.delivered)")
        .abortSignal(controller.signal);
      if (!controller.signal.aborted) setCount(result.count);
    }
    void refresh();
    window.addEventListener("focus", refresh);
    return () => { controller.abort(); window.removeEventListener("focus", refresh); };
  }, []);
  return <strong className="order-count">{count === null ? "Consultar pedidos" : count === 0 ? "Al día" : count + " para revisar"}</strong>;
}
