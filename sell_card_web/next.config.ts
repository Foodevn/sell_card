import type { NextConfig } from "next";

// Bật polling cho file watcher của Turbopack khi chạy trong Docker (compose.yaml đặt biến này).
// Chạy trực tiếp trên máy thì không đặt biến -> dùng file watcher thường.
const watchPollIntervalMs = Number(process.env.WATCH_POLL_INTERVAL_MS) || undefined;

const nextConfig: NextConfig = {
  /* config options here */
  ...(watchPollIntervalMs && {
    watchOptions: { pollIntervalMs: watchPollIntervalMs },
  }),
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
