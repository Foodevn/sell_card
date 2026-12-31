import { useState, useTransition } from "react";

import { API_ROUTES } from "@shared/constants/routes";
import type { OrderTrackingDto } from "@shared/models/dto/order.dto";
import { useMessages } from "@/i18n/messages";

/** Tra cứu đơn qua POST /api/orders/lookup (mã đơn + số điện thoại người nhận). */
export function useOrderLookup() {
  const t = useMessages();
  const [order, setOrder] = useState<OrderTrackingDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function lookup(code: string, phone: string) {
    setError(null);
    startTransition(async () => {
      try {
        const response = await fetch(API_ROUTES.orderLookup, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, phone }),
        });
        const body = (await response.json()) as { data?: OrderTrackingDto; error?: string };
        setOrder(body.data ?? null);
        setError(body.data ? null : (body.error ?? t.order.lookupFailed));
      } catch {
        setOrder(null);
        setError(t.order.lookupOffline);
      }
    });
  }

  return { order, error, pending, lookup };
}
