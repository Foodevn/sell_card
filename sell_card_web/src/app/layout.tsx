import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Shop thẻ bài",
  description: "Shop thẻ bài sưu tầm: Pokémon, One Piece, Yu-Gi-Oh!, Magic",
};

// Root layout: chỉ chứa <html>, <body>, font, CSS toàn cục.
// Khung giao diện (header, footer...) nằm trong src/layouts và được gắn qua layout của từng route group.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
