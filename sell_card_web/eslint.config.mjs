import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Quy tắc phân tầng: mỗi thư mục chỉ được import những tầng nằm dưới nó.
// Vi phạm sẽ báo lỗi khi chạy `npm run lint`.
const forbidImports = (files, layers, message) => ({
  files,
  rules: {
    "no-restricted-imports": [
      "error",
      { patterns: [{ group: layers.map((layer) => `**/${layer}/**`), message }] },
    ],
  },
});

const layerRules = [
  forbidImports(
    ["src/components/**", "src/hooks/**", "src/layouts/**"],
    ["controllers", "services", "repositories"],
    "UI không gọi thẳng server: nhận dữ liệu qua props, hoặc gọi API trong hooks.",
  ),
  forbidImports(
    ["src/app/**"],
    ["repositories"],
    "app/ lấy dữ liệu qua services, không gọi thẳng repositories.",
  ),
  forbidImports(
    ["src/controllers/**"],
    ["repositories", "components", "hooks", "layouts"],
    "Controller chỉ gọi services.",
  ),
  forbidImports(
    ["src/services/**"],
    ["controllers", "components", "hooks", "layouts"],
    "Service không phụ thuộc vào HTTP hay giao diện.",
  ),
  forbidImports(
    ["src/repositories/**"],
    ["controllers", "services", "components", "hooks", "layouts"],
    "Repository chỉ truy cập dữ liệu.",
  ),
  forbidImports(
    ["src/models/**", "src/constants/**"],
    ["controllers", "services", "repositories", "components", "hooks", "layouts"],
    "models/ và constants/ là tầng thấp nhất, không import tầng khác.",
  ),
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...layerRules,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
