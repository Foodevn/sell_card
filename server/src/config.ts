import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Cấu hình đọc từ biến môi trường, hoặc file server/.env (mẫu: server/.env.example).
// Thư mục server/ là cha của src/ (npm run dev) và của dist/ (npm start).

const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const envFile = path.join(serverDir, ".env");
if (existsSync(envFile)) process.loadEnvFile(envFile);

const { env } = process;
const isProduction = env.NODE_ENV === "production";

function required(name: string, devDefault: string): string {
  const value = env[name]?.trim();
  if (value) return value;
  if (isProduction) throw new Error(`Thiếu biến môi trường ${name} (xem server/.env.example).`);
  return devDefault;
}

function oauthClient(name: "GOOGLE" | "FACEBOOK") {
  const clientId = env[`${name}_CLIENT_ID`]?.trim();
  const clientSecret = env[`${name}_CLIENT_SECRET`]?.trim();
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

/**
 * MySQL 8 gửi khóa công khai để mã hóa mật khẩu lúc đăng nhập. Trên cùng một máy thì nhận khóa đó được; qua mạng thì
 * dùng TLS, hoặc tự chấp nhận trong DATABASE_URL (xem server/.env.example).
 */
function databaseOptions(uri: string) {
  const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(new URL(uri).hostname);
  return { uri, charset: "utf8mb4", ...(isLocal && { allowPublicKeyRetrieval: true }) };
}

const siteUrl = new URL(required("SITE_URL", "http://localhost:5173")).origin;

export const config = {
  isProduction,
  port: Number(env.PORT) || 4000,
  /** Địa chỉ khách mở trên trình duyệt: dùng cho link trong email và chuyển hướng Google / Facebook. */
  siteUrl,
  isHttps: siteUrl.startsWith("https:"),
  database: databaseOptions(required("DATABASE_URL", "mysql://sell_card:sell_card@127.0.0.1:3306/sell_card")),
  /** Khóa băm IP khi đếm số lần đặt đơn / đăng nhập (lib/client-key.ts). */
  appSecret: required("APP_SECRET", "dev-only-secret"),
  /** Số proxy đứng trước server (Nginx, Cloudflare...). 0: không có, lấy IP của kết nối. */
  trustProxy: Number(env.TRUST_PROXY) || 0,
  uploadDir: path.resolve(serverDir, env.UPLOAD_DIR || "uploads"),
  /** Bản build của client; có thì server phục vụ luôn trang web (npm start). */
  clientDir: path.resolve(serverDir, "../client/dist"),
  mail: {
    /** vd. smtp://user:pass@smtp.example.com:587. Trống: chỉ in email ra màn hình (chế độ dev). */
    smtpUrl: env.SMTP_URL?.trim() || null,
    from: env.MAIL_FROM?.trim() || "Card Vault <no-reply@localhost>",
  },
  oauth: { google: oauthClient("GOOGLE"), facebook: oauthClient("FACEBOOK") },
} as const;
