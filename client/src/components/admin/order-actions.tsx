import { useId, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router";

import { SHIPPING_METHOD_LABELS } from "@shared/constants/checkout";
import type { OrderStatus } from "@shared/constants/orders";
import { ROUTES } from "@shared/constants/routes";
import type { OrderDetailDto } from "@shared/models/dto/order.dto";
import { FormNotice } from "@/components/ui/form-notice";
import { useAdminOrderActions, type AdminOrderResult, type StatusChange } from "@/hooks/use-admin-order-actions";
import { useRefresh } from "@/hooks/use-refresh";
import { useAdminMessages } from "@/i18n/messages";

// Xử lý đơn theo luồng: Chờ xác nhận -> Đang đóng gói -> Đang giao (cần mã vận đơn) -> Đã giao.
// Hủy / hoàn trả phải bấm xác nhận lần hai và ghi lý do. Thanh toán: đánh dấu đã nhận tiền / đã hoàn tiền.

type Notice = { message: string; tone: "error" | "success" } | null;

function Block({ title, hint, children }: { title: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 border-b border-rule px-4 py-4 sm:px-6">
      <p className="text-sm font-semibold">{title}</p>
      {hint && <p className="text-xs text-mute">{hint}</p>}
      {children}
    </div>
  );
}

/** Nút nguy hiểm (hủy, hoàn): lần bấm đầu mở ô lý do + nút xác nhận. */
function ConfirmWithReason({
  label,
  confirmLabel,
  placeholder,
  disabled,
  onConfirm,
}: {
  label: string;
  confirmLabel: string;
  placeholder: string;
  disabled: boolean;
  onConfirm: (reason: string) => void;
}) {
  const { admin } = useAdminMessages();
  const id = useId();
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(true)}
        className="btn-secondary min-h-11 w-full border-sold text-sold disabled:opacity-50"
      >
        {label}
      </button>
    );
  }

  return (
    <form
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onConfirm(String(new FormData(event.currentTarget).get("reason") ?? "").trim());
        setOpen(false);
      }}
      className="flex flex-col gap-2"
    >
      <label htmlFor={id} className="text-xs font-semibold">
        {admin.order.reasonLabel}
      </label>
      <input id={id} name="reason" required placeholder={placeholder} className="min-h-11 border border-rule bg-cell px-3 text-base" />
      <div className="grid grid-cols-2 gap-2">
        <button
          type="submit"
          disabled={disabled}
          className="min-h-11 bg-sold px-3 font-mono text-sm font-semibold text-white hover:bg-[#9a1d13] disabled:opacity-50"
        >
          {confirmLabel}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="btn-secondary min-h-11 px-3">
          {admin.order.dismiss}
        </button>
      </div>
    </form>
  );
}

export function OrderActions({ order }: { order: OrderDetailDto }) {
  const t = useAdminMessages();
  const text = t.admin.order;
  const actions = useAdminOrderActions();
  const refresh = useRefresh();
  const trackingId = useId();
  const [notice, setNotice] = useState<Notice>(null);
  const [pending, startTransition] = useTransition();
  const carrier = SHIPPING_METHOD_LABELS[order.shippingMethod];

  function run(action: () => Promise<AdminOrderResult>, success: string) {
    setNotice(null);
    startTransition(async () => {
      const result = await action();
      // Đọc lại đơn trước khi báo xong: trạng thái, lịch sử, nút bước tiếp theo.
      if (result.ok) await refresh();
      startTransition(() => {
        setNotice(result.ok ? { message: success, tone: "success" } : { message: result.error, tone: "error" });
      });
    });
  }

  const change = (next: StatusChange) =>
    run(() => actions.changeStatus(order.code, next), text.moved(t.orderStatuses[next.status]));

  const nextStep: Partial<Record<OrderStatus, ReactNode>> = {
    pending: (
      <Block title={text.confirm} hint={text.confirmHint}>
        <button type="button" disabled={pending} onClick={() => change({ status: "packing" })} className="btn-primary w-full">
          {text.confirm}
        </button>
      </Block>
    ),
    packing: (
      <Block title={text.handOver(carrier)} hint={text.handOverHint}>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const trackingNumber = String(new FormData(event.currentTarget).get("tracking") ?? "").trim();
            change({ status: "shipping", trackingNumber });
          }}
          className="flex flex-col gap-2"
        >
          <label htmlFor={trackingId} className="text-xs font-semibold">
            {text.tracking}
          </label>
          <input
            id={trackingId}
            name="tracking"
            required
            autoComplete="off"
            spellCheck={false}
            className="min-h-11 border border-rule bg-cell px-3 font-mono text-base uppercase"
          />
          <button type="submit" disabled={pending} className="btn-primary w-full">
            {text.handedOver(carrier)}
          </button>
        </form>
      </Block>
    ),
    shipping: (
      <Block title={text.inTransit} hint={text.inTransitHint(order.trackingNumber ?? text.trackingMissing)}>
        <button type="button" disabled={pending} onClick={() => change({ status: "delivered" })} className="btn-primary w-full">
          {text.markDelivered}
        </button>
        <ConfirmWithReason
          label={text.returnToShop}
          confirmLabel={text.confirmReturn}
          placeholder={text.returnExample}
          disabled={pending}
          onConfirm={(reason) => change({ status: "returned", reason })}
        />
      </Block>
    ),
    delivered: (
      <Block title={text.delivered} hint={text.deliveredHint}>
        <ConfirmWithReason
          label={text.acceptReturn}
          confirmLabel={text.confirmAcceptReturn}
          placeholder={text.acceptReturnExample}
          disabled={pending}
          onConfirm={(reason) => change({ status: "returned", reason })}
        />
      </Block>
    ),
  };

  const cancellable = order.status === "pending" || order.status === "packing";
  const canMarkPaid =
    order.paymentStatus === "unpaid" && order.paymentMethod !== "cod" && order.status !== "cancelled" && order.status !== "returned";
  const canMarkRefunded = order.paymentStatus === "paid" && (order.status === "cancelled" || order.status === "returned");

  return (
    <section aria-labelledby="order-actions-title" className="flex flex-col">
      <h2 id="order-actions-title" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
        {text.process}
      </h2>

      {nextStep[order.status] ?? (
        <Block title={text.ended} hint={text.endedHint(t.orderStatuses[order.status])}>
          <span className="sr-only">{text.noMoreSteps}</span>
        </Block>
      )}

      {cancellable && (
        <Block title={text.cancel} hint={text.cancelHint}>
          <ConfirmWithReason
            label={text.cancel}
            confirmLabel={text.confirmCancel}
            placeholder={text.cancelExample}
            disabled={pending}
            onConfirm={(reason) => change({ status: "cancelled", reason })}
          />
        </Block>
      )}

      {(canMarkPaid || canMarkRefunded) && (
        <Block title={text.payment} hint={canMarkPaid ? text.markPaidHint : text.markRefundedHint}>
          {canMarkPaid ? (
            <button
              type="button"
              disabled={pending}
              onClick={() => run(() => actions.markPaid(order.code), text.paid)}
              className="btn-secondary min-h-11 w-full"
            >
              {text.markPaid}
            </button>
          ) : (
            <button
              type="button"
              disabled={pending}
              onClick={() => run(() => actions.markRefunded(order.code), text.refunded)}
              className="btn-secondary min-h-11 w-full"
            >
              {text.markRefunded}
            </button>
          )}
        </Block>
      )}

      <Block title={text.packing}>
        <Link to={ROUTES.adminPackingSlip(order.code)} className="btn-secondary min-h-11 w-full">
          {text.printSlip}
        </Link>
      </Block>

      <div className="px-4 py-4 sm:px-6">
        <FormNotice message={notice?.message ?? null} tone={notice?.tone} />
      </div>
    </section>
  );
}
