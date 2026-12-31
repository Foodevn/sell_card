import path from "node:path";

import { build } from "esbuild";

// Gộp server và phần dùng chung (shared/) thành dist/index.js; các package trong node_modules để nguyên.
await build({
  entryPoints: ["src/index.ts"],
  outfile: "dist/index.js",
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
  packages: "external",
  alias: { "@shared": path.resolve(import.meta.dirname, "../shared/src") },
  sourcemap: true,
  logLevel: "info",
  // Bản build là bản chạy thật (chạy được cả trên Windows, nơi `NODE_ENV=... node` không dùng được).
  banner: { js: 'process.env.NODE_ENV ??= "production";' },
});
