import { API_ROUTES } from "@/constants/routes";
import type { OrderStatusChangeDto, PaymentChangeStatus } from "@/models/dto/order.dto";

// Thao tác quản trị trên một đơn: chuyển trạng thái (kèm mã vận đơn / lý do), xác nhận đã nhận tiền, đã hoàn tiền.
// Gọi PATCH /api/admin/orders/:code và /api/admin/orders/:code/payment. Server kiểm tra người gọi là nhân viên /
// quản trị và bước chuyển hợp lệ (vd. không chuyển đơn đã hủy sang đang giao); nút ẩn ở giao diện không thay được việc này.
// Route Handler không tự làm mới trang đang mở: component gọi router.refresh() khi thành công.

export type AdminOrderResult = { ok: true } | { ok: false; error: string };

export type StatusChange = OrderStatusChangeDto;

interface AdminOrderActions {
  changeStatus(code: string, change: StatusChange): Promise<AdminOrderResult>;
  markPaid(code: string): Promise<AdminOrderResult>;
  markRefunded(code: string): Promise<AdminOrderResult>;
}

async function patch(url: string, body: unknown, fallback: string): Promise<AdminOrderResult> {
  try {
    const response = await fetch(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (response.ok) return { ok: true };
    const data = (await response.json().catch(() => null)) as { error?: string } | null;
    return { ok: false, error: data?.error ?? fallback };
  } catch {
    return { ok: false, error: `${fallback}: không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.` };
  }
}

function setPayment(code: string, status: PaymentChangeStatus, fallback: string): Promise<AdminOrderResult> {
  return patch(API_ROUTES.adminOrderPayment(code), { status }, fallback);
}

const adminOrderActions: AdminOrderActions = {
  changeStatus: (code, change) => patch(API_ROUTES.adminOrder(code), change, "Chưa cập nhật được đơn"),
  markPaid: (code) => setPayment(code, "paid", "Chưa lưu được thanh toán"),
  markRefunded: (code) => setPayment(code, "refunded", "Chưa lưu được hoàn tiền"),
};

export function useAdminOrderActions(): AdminOrderActions {
  return adminOrderActions;
}
