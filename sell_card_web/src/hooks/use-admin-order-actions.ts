import { useMemo } from "react";

import { useAdminMessages } from "#i18n";
import { API_ROUTES } from "@/constants/routes";
import type { AdminMessages } from "@/i18n/types";
import type { OrderStatusChangeDto, PaymentChangeStatus } from "@/models/dto/order.dto";

// Thao tác quản trị trên một đơn: chuyển trạng thái (kèm mã vận đơn / lý do), xác nhận đã nhận tiền, đã hoàn tiền.
// Gọi PATCH /api/admin/orders/:code và /api/admin/orders/:code/payment. Server kiểm tra người gọi là nhân viên /
// quản trị và bước chuyển hợp lệ (vd. không chuyển đơn đã hủy sang đang giao); nút ẩn ở giao diện không thay được việc này.
// Route Handler không tự làm mới trang đang mở: component gọi router.refresh() khi thành công.

export type AdminOrderResult = { ok: true } | { ok: false; error: string };

export type StatusChange = OrderStatusChangeDto;

type AdminText = AdminMessages["admin"];

interface AdminOrderActions {
  changeStatus(code: string, change: StatusChange): Promise<AdminOrderResult>;
  markPaid(code: string): Promise<AdminOrderResult>;
  markRefunded(code: string): Promise<AdminOrderResult>;
}

/** @param what Việc chưa làm được, ghép trước lý do khi server không trả câu lỗi. */
async function patch(url: string, body: unknown, what: string, text: AdminText): Promise<AdminOrderResult> {
  try {
    const response = await fetch(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (response.ok) return { ok: true };
    const data = (await response.json().catch(() => null)) as { error?: string } | null;
    return { ok: false, error: data?.error ?? text.failedWith(what, response.status) };
  } catch {
    return { ok: false, error: text.offline(what) };
  }
}

function createActions(text: AdminText): AdminOrderActions {
  const setPayment = (code: string, status: PaymentChangeStatus, what: string) =>
    patch(API_ROUTES.adminOrderPayment(code), { status }, what, text);

  return {
    changeStatus: (code, change) => patch(API_ROUTES.adminOrder(code), change, text.order.updateFailed, text),
    markPaid: (code) => setPayment(code, "paid", text.order.paymentFailed),
    markRefunded: (code) => setPayment(code, "refunded", text.order.refundFailed),
  };
}

export function useAdminOrderActions(): AdminOrderActions {
  const { admin } = useAdminMessages();
  return useMemo(() => createActions(admin), [admin]);
}
