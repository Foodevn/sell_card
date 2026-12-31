import type { RequestHandler } from "express";

import { config } from "../config";
import { sendError } from "../lib/respond";

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

/**
 * Chặn trang web khác gửi lệnh thay người dùng đang đăng nhập (CSRF). Trình duyệt luôn ghi Origin khi gửi
 * POST / PUT / PATCH / DELETE; phần mềm khác không ghi thì cũng không mang cookie của ai.
 */
export const sameOriginOnly: RequestHandler = (request, response, next) => {
  const { origin } = request.headers;
  if (SAFE_METHODS.includes(request.method) || !origin || origin === config.siteUrl) return next();
  // Mở web bằng địa chỉ khác SITE_URL (vd. thử trên điện thoại qua IP trong mạng nhà).
  if (URL.canParse(origin) && new URL(origin).host === request.headers.host) return next();
  sendError(request, response, 403, (t) => t.access.forbidden);
};
