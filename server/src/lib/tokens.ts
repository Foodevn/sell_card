import { createHash, randomBytes } from "node:crypto";

/** Phiên đăng nhập và cookie của nó sống chừng này từ lần dùng gần đây (xem session.repository.ts). */
export const SESSION_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;

/** Mã ngẫu nhiên cho cookie phiên và link trong email. */
export const newToken = () => randomBytes(32).toString("base64url");

/** Database chỉ lưu mã băm. Mã gốc đã ngẫu nhiên 256 bit nên không cần muối hay băm chậm như mật khẩu. */
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
