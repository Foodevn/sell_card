import type { AdminMessages } from "@shared/i18n/types";
import { callApi } from "@/lib/api";

// Dùng chung cho các hook thao tác quản trị (use-admin-*-actions.ts). Server kiểm tra quyền và luật nghiệp vụ, nút ẩn ở
// giao diện không thay được việc này. Lỗi trả về là câu theo ngôn ngữ đang xem, hiện thẳng cho nhân viên.
// Thành công thì component gọi useRefresh() để đọc lại dữ liệu của trang.

export type AdminResult<T = unknown> = { ok: true; data: T } | { ok: false; error: string };

/** @param what Việc chưa làm được, ghép trước lý do khi server không trả câu lỗi. */
export async function sendAdmin<T = unknown>(
  text: AdminMessages["admin"],
  what: string,
  url: string,
  method: string,
  body?: unknown,
): Promise<AdminResult<T>> {
  const result = await callApi<{ data: T }>(url, { method, body });
  if (result.ok) return { ok: true, data: result.body.data };
  return { ok: false, error: result.error ?? (result.status === 0 ? text.offline(what) : text.failedWith(what, result.status)) };
}
