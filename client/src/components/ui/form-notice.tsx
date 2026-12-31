import { cx } from "@shared/lib/format";

/**
 * Kết quả gửi form (lỗi từ máy chủ, hoặc báo thành công). Vùng role="status" luôn có sẵn
 * để trình đọc màn hình đọc khi nội dung đổi.
 */
export function FormNotice({ message, tone = "error" }: { message: string | null; tone?: "error" | "success" }) {
  return (
    <div role="status">
      {message && (
        <p className={cx("border-l-[3px] bg-cell px-3 py-2.5 text-sm", tone === "error" ? "border-sold" : "border-stock")}>
          {message}
        </p>
      )}
    </div>
  );
}
