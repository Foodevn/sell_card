import path from "node:path";

import { defineConfig } from "vitest/config";

const root = import.meta.dirname;

export default defineConfig({
  resolve: { alias: { "@shared": path.resolve(root, "../shared/src") } },
  test: {
    root,
    include: ["test/**/*.test.ts"],
    globalSetup: "test/global-setup.ts",
    // Các file test dùng chung một database nên chạy lần lượt.
    fileParallelism: false,
    env: {
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? "mysql://sell_card:sell_card@127.0.0.1:3306/sell_card_test",
      SITE_URL: "http://shop.test",
      APP_SECRET: "test-secret",
      TRUST_PROXY: "1",
      UPLOAD_DIR: path.join(root, "node_modules/.test-uploads"),
      GOOGLE_CLIENT_ID: "google-id",
      GOOGLE_CLIENT_SECRET: "google-secret",
      FACEBOOK_CLIENT_ID: "",
      FACEBOOK_CLIENT_SECRET: "",
      SMTP_URL: "",
    },
  },
});
