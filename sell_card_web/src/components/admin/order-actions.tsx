"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition, type FormEvent, type ReactNode } from "react";

import { FormNotice } from "@/components/ui/form-notice";
import { SHIPPING_METHOD_LABELS } from "@/constants/checkout";
import { ORDER_STATUS_LABELS, type OrderStatus } from "@/constants/orders";
import { ROUTES } from "@/constants/routes";
import { useAdminOrderActions, type AdminOrderResult, type StatusChange } from "@/hooks/use-admin-order-actions";
import type { OrderDetailDto } from "@/models/dto/order.dto";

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
        Lý do (khách sẽ thấy ở trang tra cứu)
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
          Thôi
        </button>
      </div>
    </form>
  );
}

export function OrderActions({ order }: { order: OrderDetailDto }) {
  const actions = useAdminOrderActions();
  const router = useRouter();
  const trackingId = useId();
  const [notice, setNotice] = useState<Notice>(null);
  const [pending, startTransition] = useTransition();
  const carrier = SHIPPING_METHOD_LABELS[order.shippingMethod];

  function run(action: () => Promise<AdminOrderResult>, success: string) {
    setNotice(null);
    startTransition(async () => {
      const result = await action();
      setNotice(result.ok ? { message: success, tone: "success" } : { message: result.error, tone: "error" });
      // API không tự làm mới trang đang mở: tải lại dữ liệu server (trạng thái, lịch sử, nút bước tiếp theo).
      if (result.ok) router.refresh();
    });
  }

  const change = (next: StatusChange) =>
    run(() => actions.changeStatus(order.code, next), `Đã chuyển đơn sang "${ORDER_STATUS_LABELS[next.status]}".`);

  const nextStep: Partial<Record<OrderStatus, ReactNode>> = {
    pending: (
      <Block title="Xác nhận đơn" hint="Kiểm tra còn hàng đúng tình trạng, rồi xác nhận để bắt đầu đóng gói.">
        <button type="button" disabled={pending} onClick={() => change({ status: "packing" })} className="btn-primary w-full">
          Xác nhận đơn
        </button>
      </Block>
    ),
    packing: (
      <Block title={`Giao cho ${carrier}`} hint="Tạo vận đơn bên hãng vận chuyển rồi nhập mã vận đơn để khách theo dõi.">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const trackingNumber = String(new FormData(event.currentTarget).get("tracking") ?? "").trim();
            change({ status: "shipping", trackingNumber });
          }}
          className="flex flex-col gap-2"
        >
          <label htmlFor={trackingId} className="text-xs font-semibold">
            Mã vận đơn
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
            Đã giao cho {carrier}
          </button>
        </form>
      </Block>
    ),
    shipping: (
      <Block title="Đang giao" hint={`Mã vận đơn ${order.trackingNumber ?? "chưa có"}. Cập nhật khi hãng báo kết quả.`}>
        <button type="button" disabled={pending} onClick={() => change({ status: "delivered" })} className="btn-primary w-full">
          Đã giao thành công
        </button>
        <ConfirmWithReason
          label="Hoàn về shop"
          confirmLabel="Xác nhận hoàn"
          placeholder="Vd. khách không nhận hàng"
          disabled={pending}
          onConfirm={(reason) => change({ status: "returned", reason })}
        />
      </Block>
    ),
    delivered: (
      <Block title="Đã giao" hint="Khách gửi trả trong 7 ngày (sai tình trạng so với mô tả) thì nhận lại hàng ở đây. Hàng cộng lại kho đúng tình trạng cũ: thẻ không còn đúng tình trạng thì vào sản phẩm, bớt ở mục Kiểm kho.">
        <ConfirmWithReason
          label="Nhận hàng trả lại"
          confirmLabel="Xác nhận trả hàng"
          placeholder="Vd. thẻ không đúng tình trạng LP"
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
        Xử lý đơn
      </h2>

      {nextStep[order.status] ?? (
        <Block title="Đơn đã kết thúc" hint={`Trạng thái cuối: ${ORDER_STATUS_LABELS[order.status]}.`}>
          <span className="sr-only">Không còn bước xử lý.</span>
        </Block>
      )}

      {cancellable && (
        <Block title="Hủy đơn" hint="Hết hàng, khách yêu cầu hủy, hoặc không liên lạc được.">
          <ConfirmWithReason
            label="Hủy đơn"
            confirmLabel="Xác nhận hủy"
            placeholder="Vd. khách yêu cầu hủy"
            disabled={pending}
            onConfirm={(reason) => change({ status: "cancelled", reason })}
          />
        </Block>
      )}

      {(canMarkPaid || canMarkRefunded) && (
        <Block
          title="Thanh toán"
          hint={canMarkPaid ? "Đối chiếu sao kê, thấy tiền về đúng số và nội dung có mã đơn." : "Đơn đã hủy / hoàn nhưng khách đã trả tiền."}
        >
          {canMarkPaid ? (
            <button
              type="button"
              disabled={pending}
              onClick={() => run(() => actions.markPaid(order.code), "Đã ghi nhận thanh toán.")}
              className="btn-secondary min-h-11 w-full"
            >
              Đã nhận tiền
            </button>
          ) : (
            <button
              type="button"
              disabled={pending}
              onClick={() => run(() => actions.markRefunded(order.code), "Đã ghi nhận hoàn tiền.")}
              className="btn-secondary min-h-11 w-full"
            >
              Đã hoàn tiền cho khách
            </button>
          )}
        </Block>
      )}

      <Block title="Đóng gói">
        <Link href={ROUTES.adminPackingSlip(order.code)} className="btn-secondary min-h-11 w-full">
          In phiếu đóng gói
        </Link>
      </Block>

      <div className="px-4 py-4 sm:px-6">
        <FormNotice message={notice?.message ?? null} tone={notice?.tone} />
      </div>
    </section>
  );
}
