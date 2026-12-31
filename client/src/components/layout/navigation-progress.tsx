import { useNavigation } from "react-router";

import { useMessages } from "@/i18n/messages";

/** Vạch cam chạy ở mép trên khi đang tải trang kế tiếp; tải nhanh thì không kịp hiện (xem .nav-progress trong globals.css). */
export function NavigationProgress() {
  const t = useMessages();
  const { state } = useNavigation();
  if (state === "idle") return null;
  return (
    <div role="status" className="nav-progress print:hidden">
      <span className="sr-only">{t.common.loading}</span>
    </div>
  );
}
