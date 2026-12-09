import Link from "next/link";
import type { ReactNode } from "react";

import { ROUTES } from "@/constants/routes";

// Khung trang cho phần shop: header, nội dung, footer.
// Được dùng trong src/app/(shop)/layout.tsx; trang admin sau này sẽ có layout riêng (vd: admin-layout.tsx).
export function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-black/10 dark:border-white/15">
        <div className="mx-auto flex w-full max-w-6xl items-center px-4 py-3">
          <Link href={ROUTES.home} className="font-mono text-lg font-bold">
            SELL_CARD
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>

      <footer className="border-t border-black/10 dark:border-white/15">
        <p className="mx-auto w-full max-w-6xl px-4 py-4 text-xs text-zinc-500">
          Shop thẻ bài sưu tầm
        </p>
      </footer>
    </div>
  );
}
