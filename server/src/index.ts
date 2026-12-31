import { existsSync } from "node:fs";

import { createApp } from "./app";
import { config } from "./config";
import { pool } from "./db/pool";
import { deleteOldRateLimits } from "./repositories/rate-limit.repository";
import { deleteExpiredSessions } from "./repositories/session.repository";

const CLEANUP_INTERVAL_MS = 60 * 60 * 1000;

const server = createApp().listen(config.port, (error?: Error) => {
  if (error) throw error;
  console.info(`[server] API chạy ở http://localhost:${config.port}`);
  console.info(existsSync(config.clientDir) ? `[server] Trang web: ${config.siteUrl}` : "[server] Chưa có bản build của client: chỉ phục vụ API.");
  if (config.isProduction && !config.mail.smtpUrl) console.warn("[server] Chưa có SMTP_URL: không gửi được email xác minh và đặt lại mật khẩu.");
});

pool.query("SELECT 1").catch((error: Error) => console.error(`[server] Không kết nối được MySQL (DATABASE_URL): ${error.message}`));

function cleanUp() {
  Promise.all([deleteExpiredSessions(), deleteOldRateLimits()]).catch((error: Error) => console.error("[server] dọn dữ liệu cũ:", error.message));
}
const cleanupTimer = setInterval(cleanUp, CLEANUP_INTERVAL_MS);

/** Dừng êm: xong request đang chạy rồi mới đóng kết nối database. */
function stop() {
  clearInterval(cleanupTimer);
  server.close(() => void pool.end().then(() => process.exit(0)));
  server.closeIdleConnections();
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
