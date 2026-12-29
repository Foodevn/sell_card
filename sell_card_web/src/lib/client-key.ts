import "server-only";

import { createHmac } from "node:crypto";

// Nhận ra "cùng một người dùng mạng" để giới hạn số lần đặt đơn / tra cứu (sql/tcg_shop_schema.sql phần 6b).
// Database chỉ lưu mã băm, không lưu IP.

/** IPv6: một thuê bao có cả dải /64 nên chỉ lấy 4 nhóm đầu, không thì đổi địa chỉ liên tục là qua được giới hạn. */
function networkOf(ip: string): string {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (mapped) return mapped[1];
  if (!ip.includes(":")) return ip;
  const [head, tail] = ip.toLowerCase().split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const zeros = tail === undefined ? 0 : Math.max(0, 8 - left.length - right.length);
  return [...left, ...Array<string>(zeros).fill("0"), ...right].slice(0, 4).join(":");
}

/**
 * null khi không biết IP hoặc truy cập từ chính máy đang chạy web (lúc phát triển): bỏ qua giới hạn theo IP.
 * Vercel tự ghi đè hai header này nên người dùng không giả được; đặt web sau proxy khác thì proxy đó cũng phải ghi đè.
 */
export function clientKey(headers: Headers): string | null {
  const ip = headers.get("x-real-ip")?.trim() || headers.get("x-forwarded-for")?.split(",")[0].trim();
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!ip || !secret) return null;
  const network = networkOf(ip);
  if (ip === "::1" || network === "127.0.0.1") return null;
  return createHmac("sha256", secret).update(network).digest("hex").slice(0, 32);
}
