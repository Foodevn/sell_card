import { useMemo } from "react";

import { API_ROUTES } from "@shared/constants/routes";
import type { AdminMessages } from "@shared/i18n/types";
import type { OrderStatusChangeDto, PaymentChangeStatus } from "@shared/models/dto/order.dto";
import { useAdminMessages } from "@/i18n/messages";

import { sendAdmin, type AdminResult } from "./admin-api";

export type AdminOrderResult = AdminResult;
export type StatusChange = OrderStatusChangeDto;

/** Thao tác trên một đơn: chuyển trạng thái (kèm mã vận đơn / lý do), xác nhận đã nhận tiền, đã hoàn tiền. */
const createActions = (text: AdminMessages["admin"]) => {
  const setPayment = (code: string, status: PaymentChangeStatus, what: string) =>
    sendAdmin(text, what, API_ROUTES.adminOrderPayment(code), "PATCH", { status });
  return {
    changeStatus: (code: string, change: StatusChange) => sendAdmin(text, text.order.updateFailed, API_ROUTES.adminOrder(code), "PATCH", change),
    markPaid: (code: string) => setPayment(code, "paid", text.order.paymentFailed),
    markRefunded: (code: string) => setPayment(code, "refunded", text.order.refundFailed),
  };
};

export function useAdminOrderActions() {
  const { admin } = useAdminMessages();
  return useMemo(() => createActions(admin), [admin]);
}
