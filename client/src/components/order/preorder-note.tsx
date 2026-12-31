import type { ReactNode } from "react";

/** Ô báo đơn có hàng đặt trước (trang đặt hàng, tra cứu, quản trị, phiếu đóng gói). */
export function PreorderNote({ children }: { children: ReactNode }) {
  return <p className="border-l-[3px] border-accent bg-cell px-3 py-2.5 text-sm">{children}</p>;
}
