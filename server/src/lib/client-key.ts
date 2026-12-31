import { createHmac } from "node:crypto";
import type { Request } from "express";

import { config } from "../config";

// Nhận ra "cùng một người dùng mạng" để giới hạn số lần đặt đơn / tra cứu / đăng nhập.
// Database chỉ lưu mã băm, không lưu IP.

/** IPv6: một thuê bao có cả dải /64 nên chỉ lấy 4 nhóm đầu, không thì đổi địa chỉ liên tục là qua được giới hạn. */
export function networkOf(ip: string): string {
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
 * null khi không biết IP hoặc truy cập từ chính máy đang chạy server (lúc phát triển): bỏ qua giới hạn theo IP.
 * Server đứng sau proxy (Nginx, Cloudflare...) thì phải đặt TRUST_PROXY, không thì mọi khách có chung IP của proxy.
 */
export function clientKey(request: Request): string | null {
  const { ip } = request;
  if (!ip) return null;
  const network = networkOf(ip);
  if (ip === "::1" || network === "127.0.0.1") return null;
  return createHmac("sha256", config.appSecret).update(network).digest("hex").slice(0, 32);
}
