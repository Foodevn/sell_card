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
    ["src/i18n/**"],
    ["controllers", "services", "repositories", "components", "hooks", "layouts"],
    "i18n/ chỉ chứa câu chữ và cách viết tiền, ngày; tầng nào cũng import được nên không import ngược lại.",
  ),
  forbidImports(
    ["src/models/**", "src/constants/**"],
    ["controllers", "services", "repositories", "components", "hooks", "layouts"],
    "models/ và constants/ là tầng thấp nhất, không import tầng khác.",
  ),
];

// Câu chữ cho người dùng phải nằm trong src/i18n (mỗi ngôn ngữ một file). Bắt chữ có dấu tiếng Việt viết thẳng trong code,
// trừ chuỗi chỉ lập trình viên thấy: log, new Error(...), ghi chú của use(browser("...")), tên thao tác để ghi log.
const VIETNAMESE = "/[À-ÖØ-öø-ỹ]/";
const developerOnly = [
  "NewExpression[callee.name='Error'] *",
  "CallExpression[callee.object.name='console'] *",
  "CallExpression[callee.name='browser'] > Literal",
  "CallExpression[callee.name=/^(serverError|handleWrite)$/] > Literal:first-child",
].join(", ");

const i18nRule = {
  files: ["src/**/*.{ts,tsx}"],
  ignores: [
    "src/i18n/**",
    // Tên game viết giống nhau ở mọi ngôn ngữ; tên ngôn ngữ viết bằng chính ngôn ngữ đó.
    "src/constants/games.ts",
    "src/components/layout/language-switch.tsx",
    // Đọc / ghi dữ liệu tiếng Việt trong database.
    "src/lib/auto-notes.ts",
    "src/repositories/**",
  ],
  rules: {
    "no-restricted-syntax": [
      "error",
      ...[`Literal[value=${VIETNAMESE}]`, `TemplateElement[value.raw=${VIETNAMESE}]`, `JSXText[value=${VIETNAMESE}]`].map(
        (node) => ({
          selector: `${node}:not(${developerOnly})`,
          message: "Câu chữ cho người dùng: thêm vào src/i18n/vi và src/i18n/en rồi gọi useMessages() / getMessages().",
        }),
      ),
    ],
  },
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...layerRules,
  i18nRule,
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
