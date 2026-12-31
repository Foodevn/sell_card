import type { OrderStatus, PaymentStatus } from "@shared/constants/orders";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { useMessages } from "@/i18n/messages";

// Nhãn trạng thái đơn và thanh toán. Luôn có chữ, không chỉ dựa vào màu.

const STATUS_TONES: Record<OrderStatus, BadgeTone> = {
  pending: "accent",
  packing: "ink",
  shipping: "slab",
  delivered: "success",
  cancelled: "danger",
  returned: "neutral",
};

const PAYMENT_TONES: Record<PaymentStatus, BadgeTone> = {
  unpaid: "neutral",
  paid: "success",
  refunded: "ink",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const t = useMessages();
  return <Badge tone={STATUS_TONES[status]}>{t.orderStatuses[status]}</Badge>;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const t = useMessages();
  return <Badge tone={PAYMENT_TONES[status]}>{t.paymentStatuses[status]}</Badge>;
}
