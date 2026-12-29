import type { NextConfig } from "next";

// Bật polling cho file watcher của Turbopack khi chạy trong Docker (compose.yaml đặt biến này).
// Chạy trực tiếp trên máy thì không đặt biến -> dùng file watcher thường.
const watchPollIntervalMs = Number(process.env.WATCH_POLL_INTERVAL_MS) || undefined;

// Ảnh sản phẩm nằm trong bucket công khai product-images của Supabase Storage (sql/tcg_shop_schema.sql phần 10).
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL) : null;

const nextConfig: NextConfig = {
  /* config options here */
  ...(watchPollIntervalMs && {
    watchOptions: { pollIntervalMs: watchPollIntervalMs },
  }),
  experimental: {
    agentFeedback: true,
  },
  ...(supabaseUrl && {
    images: {
      remotePatterns: [new URL("/storage/v1/object/public/product-images/**", supabaseUrl)],
      // Supabase CLI chạy trên máy (127.0.0.1): Next mặc định không tải ảnh từ địa chỉ nội bộ.
      dangerouslyAllowLocalIP: ["127.0.0.1", "localhost"].includes(supabaseUrl.hostname),
    },
  }),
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
