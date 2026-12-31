import compression from "compression";
import express, { type ErrorRequestHandler, type Express } from "express";
import helmet from "helmet";

import { UPLOADS_PATH } from "@shared/lib/product-image";

import { config } from "./config";
import { sendError } from "./lib/respond";
import { sameOriginOnly } from "./middleware/same-origin";
import { loadSession } from "./middleware/session";
import { adminRoutes } from "./routes/admin.routes";
import { apiRoutes } from "./routes/api.routes";
import { authRoutes } from "./routes/auth.routes";
import { serveClient } from "./web";

/** Lỗi trước khi vào route: body không phải JSON, body quá lớn, đường dẫn có mã % hỏng... */
const onError: ErrorRequestHandler = (error, request, response, next) => {
  if (response.headersSent) return next(error);
  const status = Number((error as { status?: unknown }).status);
  if (status >= 400 && status < 500) return sendError(request, response, status, (t) => (status === 404 ? t.pathNotFound : t.invalidBody));
  console.error("[server]", error);
  sendError(request, response, 500, (t) => t.loadFailed);
};

export function createApp(): Express {
  const app = express();
  app.set("trust proxy", config.trustProxy);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          // Ảnh sản phẩm có thể trỏ tới địa chỉ khác (cột image_url).
          "img-src": ["'self'", "data:", "https:"],
          "style-src": ["'self'", "'unsafe-inline'"],
          "font-src": ["'self'", "data:"],
          "upgrade-insecure-requests": config.isHttps ? [] : null,
        },
      },
      strictTransportSecurity: config.isHttps,
    }),
  );
  app.use(compression());

  app.use(UPLOADS_PATH, express.static(config.uploadDir, { immutable: true, maxAge: "1y", index: false, fallthrough: false }));
  app.use("/auth", authRoutes);

  app.use(
    "/api",
    // Dữ liệu theo từng người, luôn mới: không cho trình duyệt hay CDN giữ lại.
    (_request, response, next) => {
      response.set("Cache-Control", "no-store");
      next();
    },
    sameOriginOnly,
    express.json({ limit: "200kb" }),
    loadSession,
  );
  app.use("/api/admin", adminRoutes);
  app.use("/api", apiRoutes);
  app.use(["/api", "/auth"], (request, response) => sendError(request, response, 404, (t) => t.pathNotFound));

  serveClient(app);
  app.use(onError);
  return app;
}
