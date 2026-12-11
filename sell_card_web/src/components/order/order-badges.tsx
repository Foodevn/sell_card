import { Badge, type BadgeTone } from "@/components/ui/badge";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  type OrderStatus,
  type PaymentStatus,
} from "@/constants/orders";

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
  return <Badge tone={STATUS_TONES[status]}>{ORDER_STATUS_LABELS[status]}</Badge>;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <Badge tone={PAYMENT_TONES[status]}>{PAYMENT_STATUS_LABELS[status]}</Badge>;
}
