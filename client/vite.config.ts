import path from "node:path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const root = import.meta.dirname;
/** Địa chỉ API (server/): Vite chuyển tiếp các đường dẫn này, nên trình duyệt chỉ thấy một địa chỉ và cookie dùng được. */
const apiUrl = process.env.API_URL ?? "http://localhost:4000";
/** Docker Desktop trên Windows / macOS không báo cho container biết file vừa sửa: dò theo chu kỳ (ms). */
const pollInterval = Number(process.env.WATCH_POLL_INTERVAL_MS) || 0;

export default defineConfig({
  root,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@shared": path.resolve(root, "../shared/src"),
      "@": path.resolve(root, "src"),
    },
  },
  server: {
    port: 5173,
    // Trong Docker phải nghe trên mọi địa chỉ thì máy host mới mở được (compose.yaml đặt DEV_HOST).
    host: process.env.DEV_HOST,
    proxy: { "/api": apiUrl, "/auth": apiUrl, "/uploads": apiUrl },
    watch: pollInterval > 0 ? { usePolling: true, interval: pollInterval } : undefined,
  },
});
