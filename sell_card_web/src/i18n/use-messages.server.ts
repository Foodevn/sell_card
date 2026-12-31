import { use } from "react";

import { getAdminMessages, getMessages } from "./server";
import type { AdminMessages, Messages } from "./types";

// Bản chạy trong Server Component của "#i18n" (điều kiện "react-server" trong package.json).
// Cùng tên hàm với bản trình duyệt, nên component dùng được ở cả hai nơi (bảng đơn hàng, ảnh thẻ...) chỉ viết một lần.

export function useMessages(): Messages {
  return use(getMessages());
}

export function useAdminMessages(): AdminMessages {
  return use(getAdminMessages());
}
