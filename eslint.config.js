import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

// Quy tắc phân tầng: mỗi thư mục chỉ được import những tầng nằm dưới nó.
const forbidImports = (files, layers, message) => ({
  files,
  rules: {
    "no-restricted-imports": ["error", { patterns: [{ group: layers.map((layer) => `**/${layer}/**`), message }] }],
  },
});

const layerRules = [
  forbidImports(["client/src/**"], ["server"], "Client không import code của server: gọi API qua lib/api.ts."),
  forbidImports(["server/src/routes/**"], ["services", "repositories"], "Route chỉ nối đường dẫn với controller."),
  forbidImports(["server/src/controllers/**"], ["repositories"], "Controller chỉ gọi services."),
  forbidImports(["server/src/services/**"], ["controllers", "routes", "middleware"], "Service không phụ thuộc vào HTTP."),
  forbidImports(["server/src/repositories/**"], ["controllers", "routes", "middleware", "services"], "Repository chỉ truy cập dữ liệu."),
  forbidImports(["shared/src/**"], ["client", "server"], "shared/ dùng cho cả hai phía nên không import ngược lại."),
];

// Câu chữ cho người dùng phải nằm trong shared/src/i18n (mỗi ngôn ngữ một file). Bắt chữ có dấu tiếng Việt viết thẳng
// trong code, trừ chuỗi chỉ lập trình viên thấy: log, new Error(...), tên thao tác để ghi log.
const VIETNAMESE = "/[À-ÖØ-öø-ỹ]/";
const developerOnly = [
  "NewExpression[callee.name='Error'] *",
  "CallExpression[callee.object.name='console'] *",
  "CallExpression[callee.name=/^(handle|write)$/] > Literal:first-child",
].join(", ");

const i18nRule = {
  files: ["client/src/**", "server/src/**", "shared/src/**"],
  ignores: [
    "shared/src/i18n/**",
    // Tên game viết giống nhau ở mọi ngôn ngữ; tên ngôn ngữ viết bằng chính ngôn ngữ đó.
    "shared/src/constants/games.ts",
    "client/src/components/layout/language-switch.tsx",
    // Đọc / ghi dữ liệu tiếng Việt trong database.
    "shared/src/lib/auto-notes.ts",
    "server/src/repositories/**",
    // Nội dung email, có đủ hai ngôn ngữ trong file.
    "server/src/lib/emails.ts",
  ],
  rules: {
    "no-restricted-syntax": [
      "error",
      ...[`Literal[value=${VIETNAMESE}]`, `TemplateElement[value.raw=${VIETNAMESE}]`, `JSXText[value=${VIETNAMESE}]`].map((node) => ({
        selector: `${node}:not(${developerOnly})`,
        message: "Câu chữ cho người dùng: thêm vào shared/src/i18n/vi và shared/src/i18n/en rồi gọi useMessages().",
      })),
    ],
  },
};

export default defineConfig([
  // sell_card_web: bản Next.js cũ, có cấu hình riêng.
  globalIgnores(["**/dist/", "sell_card_web/", "graphify-out/"]),
  js.configs.recommended,
  tseslint.configs.recommended,
  { files: ["client/src/**"], extends: [reactHooks.configs.flat.recommended], languageOptions: { globals: globals.browser } },
  { files: ["server/**", "*.js"], languageOptions: { globals: globals.node } },
  ...layerRules,
  i18nRule,
]);
