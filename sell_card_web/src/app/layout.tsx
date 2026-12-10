import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono, Silkscreen } from "next/font/google";

import { SITE } from "@/constants/site";

import "./globals.css";

// Font theo docs/spec.md: Silkscreen (tiêu đề tiếng Anh), JetBrains Mono (thông số), Be Vietnam Pro (nội dung).
// Silkscreen không có subset tiếng Việt, nên không dùng cho chữ có dấu.
const beVietnam = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin", "vietnamese"],
  display: "swap",
});

const silkscreen = Silkscreen({
  variable: "--font-silkscreen",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: `${SITE.name} · Shop thẻ bài sưu tầm`, template: `%s · ${SITE.name}` },
  description: SITE.description,
};

export const viewport: Viewport = {
  themeColor: "#e9e9e9",
};

// Root layout: chỉ chứa <html>, <body>, font, CSS toàn cục.
// Khung giao diện (header, footer...) nằm trong src/layouts và được gắn qua layout của từng route group.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${beVietnam.variable} ${jetbrainsMono.variable} ${silkscreen.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
