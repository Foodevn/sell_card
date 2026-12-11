import type { OrderStatus } from "@/constants/orders";

// Thao tác quản trị trên một đơn: chuyển trạng thái (kèm mã vận đơn / lý do), xác nhận đã nhận tiền, đã hoàn tiền.
//
// CHƯA nối database: mọi hàm trả lỗi "chưa lưu được", không giả vờ thành công.
// Khi có Supabase: gọi /api/admin/orders/:code. Server phải kiểm tra người gọi là nhân viên / quản trị,
// và kiểm tra bước chuyển hợp lệ (vd. không chuyển đơn đã hủy sang đang giao).

export type AdminOrderResult = { ok: true } | { ok: false; error: string };

export interface StatusChange {
  status: OrderStatus;
  trackingNumber?: string;
  reason?: string;
}

interface AdminOrderActions {
  changeStatus(code: string, change: StatusChange): Promise<AdminOrderResult>;
  markPaid(code: string): Promise<AdminOrderResult>;
  markRefunded(code: string): Promise<AdminOrderResult>;
}

function notConnected(what: string): AdminOrderResult {
  return { ok: false, error: `${what}: trang quản trị chưa nối với database (Supabase).` };
}

const adminOrderActions: AdminOrderActions = {
  changeStatus: async () => notConnected("Chưa cập nhật được đơn"),
  markPaid: async () => notConnected("Chưa lưu được thanh toán"),
  markRefunded: async () => notConnected("Chưa lưu được hoàn tiền"),
};

export function useAdminOrderActions(): AdminOrderActions {
  return adminOrderActions;
}
