import { useCallback } from "react";
import { useRevalidator } from "react-router";

/** Đọc lại dữ liệu của trang đang mở (và phiên đăng nhập), giữ nguyên những gì đang gõ trong form. Xong thì promise mới xong. */
export function useRefresh(): () => Promise<void> {
  const { revalidate } = useRevalidator();
  return useCallback(() => revalidate(), [revalidate]);
}
