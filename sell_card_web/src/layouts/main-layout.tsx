import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { AccountLink, GuestAccountLink } from "@/components/layout/account-link";
import { AdminLink } from "@/components/layout/admin-link";
import { CartButton } from "@/components/layout/cart-button";
import { HeaderSearch } from "@/components/layout/header-search";
import { MainNav, MainNavFallback } from "@/components/layout/main-nav";
import { CATALOG_PARAMS } from "@/constants/catalog";
import { CHECKOUT_PAYMENT_METHODS, PAYMENT_METHOD_SHORT_LABELS } from "@/constants/checkout";
import { GAME_CODES, GAME_LABELS } from "@/constants/games";
import { PRODUCT_TYPE_LABELS, PRODUCT_TYPES } from "@/constants/products";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";

// Khung trang cho phần shop: header, nội dung, footer.
// Được dùng trong src/app/(shop)/layout.tsx; trang admin sau này sẽ có layout riêng (vd: admin-layout.tsx).

function Logo() {
  return (
    <Link
      href={ROUTES.home}
      aria-label={`${SITE.name}, về trang chủ`}
      className="flex items-center gap-2.5 border-r border-rule px-3 hover:bg-cell focus-visible:-outline-offset-2 sm:px-5"
    >
      <span aria-hidden="true" className="grid size-7 place-items-center border-[3px] border-accent font-pixel text-[10px] leading-none">
        CV
      </span>
      <span translate="no" className="font-pixel text-base leading-none whitespace-nowrap sm:text-lg">
        {SITE.wordmark}
      </span>
    </Link>
  );
}

function Footer() {
  const columns: Array<{ title: string; items: ReactNode[] }> = [
    {
      title: "Sản phẩm",
      items: PRODUCT_TYPES.map((type) => (
        <Link key={type} href={`${ROUTES.cards}?${CATALOG_PARAMS.type}=${type}`} className="hover:underline">
          {PRODUCT_TYPE_LABELS[type]}
        </Link>
      )),
    },
    {
      title: "Game",
      items: GAME_CODES.map((game) => (
        <Link key={game} href={`${ROUTES.cards}?${CATALOG_PARAMS.game}=${game}`} className="hover:underline">
          {GAME_LABELS[game]}
        </Link>
      )),
    },
    {
      title: "Mua hàng",
      items: [
        <Link key="lookup" href={ROUTES.orderLookup} className="font-medium text-ink underline underline-offset-2">
          Tra cứu đơn hàng
        </Link>,
        `Thanh toán: ${CHECKOUT_PAYMENT_METHODS.map((method) => PAYMENT_METHOD_SHORT_LABELS[method.id]).join(", ")}`,
        "Giao hàng: GHN, GHTK, Viettel Post",
        "Đóng gói chống cong, có bảo hiểm cho đơn giá trị cao",
      ],
    },
    {
      title: "Liên hệ",
      items: [`Hotline ${SITE.hotline}`, "Hỗ trợ 9:00–21:00 mỗi ngày"],
    },
  ];

  return (
    <footer className="border-t border-rule">
      <div className="frame grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {columns.map((column) => (
          <div key={column.title} className="border-b border-rule px-4 py-6 sm:px-5 sm:odd:border-r lg:border-b-0 lg:border-r lg:last:border-r-0">
            <h2 className="mb-3 text-sm font-semibold">{column.title}</h2>
            <ul className="flex flex-col gap-2 text-sm text-mute">
              {column.items.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="frame flex flex-wrap items-start justify-between gap-x-6 gap-y-3 border-t border-rule px-4 py-4 text-xs text-mute sm:px-5">
        <p className="max-w-3xl">
          {SITE.name} là shop độc lập. Pokémon, One Piece, Yu-Gi-Oh! và Magic: The Gathering là thương hiệu của các chủ sở
          hữu tương ứng; tên game chỉ dùng để mô tả sản phẩm. Giá và hình trên trang hiện là dữ liệu mẫu.
        </p>
        <Link href={ROUTES.adminOrders} className="inline-flex min-h-6 items-center underline underline-offset-2 hover:text-ink">
          Trang quản trị
        </Link>
      </div>
    </footer>
  );
}

export function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <a
        href="#main"
        className="sr-only z-50 bg-accent px-4 py-2 font-mono text-sm focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Bỏ qua đến nội dung
      </a>

      <header className="sticky top-0 z-30 border-b border-rule bg-ground">
        <div className="frame flex h-14 items-stretch md:h-16">
          <Logo />
          <nav aria-label="Danh mục" className="hidden items-stretch lg:flex">
            <Suspense fallback={<MainNavFallback />}>
              <MainNav />
            </Suspense>
          </nav>
          <Link
            href={ROUTES.cards}
            className="flex items-center px-3 text-sm whitespace-nowrap hover:bg-cell focus-visible:-outline-offset-2 sm:px-4 lg:hidden"
          >
            Sản phẩm
          </Link>
          <div className="hidden flex-1 border-l border-rule md:block">
            <HeaderSearch />
          </div>
          {/* AdminLink và AccountLink đọc cookie phiên: nằm trong Suspense để các trang vẫn prerender được
              (static shell có bản chưa đăng nhập, phiên thật stream vào sau). */}
          <Suspense fallback={null}>
            <AdminLink />
          </Suspense>
          <div className="ml-auto border-l border-rule md:ml-0">
            <Suspense fallback={<GuestAccountLink />}>
              <AccountLink />
            </Suspense>
          </div>
          <div className="border-l border-rule">
            <CartButton />
          </div>
        </div>
        <div className="frame h-14 border-t border-rule md:hidden">
          <HeaderSearch />
        </div>
      </header>

      <main id="main" tabIndex={-1} className="frame flex flex-1 flex-col focus:outline-none">
        {children}
      </main>

      <Footer />
    </div>
  );
}
