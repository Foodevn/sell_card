import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono, Silkscreen } from "next/font/google";
import { notFound } from "next/navigation";
import { lang } from "next/root-params";

import { SITE } from "@/constants/site";
import { isLocale, LOCALES } from "@/i18n/config";
import { MessagesProvider } from "@/i18n/provider";
import { getLocale, getMessages } from "@/i18n/server";

import "../globals.css";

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

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = await getMessages();
  return { title: { default: meta.siteTitle, template: `%s · ${SITE.name}` }, description: meta.siteDescription };
}

export const viewport: Viewport = {
  themeColor: "#e9e9e9",
};

// Root layout: chỉ chứa <html>, <body>, font, CSS toàn cục.
// Khung giao diện (header, footer...) nằm trong src/layouts và được gắn qua layout của từng route group.
// [lang] không hiện trên URL: proxy chọn vi / en theo cookie (src/proxy.ts), mỗi trang có sẵn bản dựng trước cho từng ngôn ngữ.
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  // Đường dẫn đuôi ảnh (/logo.png) không qua proxy: file không có thì đoạn đầu không phải mã ngôn ngữ, báo 404.
  if (!isLocale(await lang())) notFound();
  const locale = await getLocale();
  return (
    <html
      lang={locale}
      className={`${beVietnam.variable} ${jetbrainsMono.variable} ${silkscreen.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <MessagesProvider locale={locale}>{children}</MessagesProvider>
      </body>
    </html>
  );
}
