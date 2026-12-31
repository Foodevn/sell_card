import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { useMessages } from "#i18n";
import { AccountLink, GuestAccountLink } from "@/components/layout/account-link";
import { AdminLink } from "@/components/layout/admin-link";
import { CartButton } from "@/components/layout/cart-button";
import { HeaderSearch } from "@/components/layout/header-search";
import { LanguageSwitch } from "@/components/layout/language-switch";
import { MainNav, MainNavFallback } from "@/components/layout/main-nav";
import { CATALOG_PARAMS } from "@/constants/catalog";
import { CHECKOUT_PAYMENT_METHOD_IDS, PAYMENT_METHOD_SHORT_LABELS } from "@/constants/checkout";
import { GAME_CODES, GAME_LABELS } from "@/constants/games";
import { PRODUCT_TYPES } from "@/constants/products";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";

// Khung trang cho phần shop: header, nội dung, footer.
// Được dùng trong src/app/[lang]/(shop)/layout.tsx; trang quản trị dùng admin-layout.tsx.

function Logo() {
  const t = useMessages();
  return (
    <Link
      href={ROUTES.home}
      aria-label={t.header.logo}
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
  const t = useMessages();
  const columns: Array<{ title: string; items: ReactNode[] }> = [
    {
      title: t.common.products,
      items: PRODUCT_TYPES.map((type) => (
        <Link key={type} href={`${ROUTES.cards}?${CATALOG_PARAMS.type}=${type}`} className="hover:underline">
          {t.productTypes[type]}
        </Link>
      )),
    },
    {
      title: t.catalog.game,
      items: GAME_CODES.map((game) => (
        <Link key={game} href={`${ROUTES.cards}?${CATALOG_PARAMS.game}=${game}`} className="hover:underline">
          {GAME_LABELS[game]}
        </Link>
      )),
    },
    {
      title: t.footer.shopping,
      items: [
        <Link key="lookup" href={ROUTES.orderLookup} className="font-medium text-ink underline underline-offset-2">
          {t.common.trackOrder}
        </Link>,
        t.footer.payment(CHECKOUT_PAYMENT_METHOD_IDS.map((id) => PAYMENT_METHOD_SHORT_LABELS[id]).join(", ")),
        t.footer.delivery,
        t.footer.packaging,
      ],
    },
    {
      title: t.footer.contact,
      items: [`Hotline ${SITE.hotline}`, t.footer.hours],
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
        <p className="max-w-3xl">{t.footer.disclaimer}</p>
        <Link href={ROUTES.adminOrders} className="inline-flex min-h-6 items-center underline underline-offset-2 hover:text-ink">
          {t.header.adminSite}
        </Link>
      </div>
    </footer>
  );
}

export function MainLayout({ children }: { children: ReactNode }) {
  const t = useMessages();
  return (
    <div className="flex flex-1 flex-col">
      <a
        href="#main"
        className="sr-only z-50 bg-accent px-4 py-2 font-mono text-sm focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t.common.skipToContent}
      </a>

      <header className="sticky top-0 z-30 border-b border-rule bg-ground">
        <div className="frame flex h-14 items-stretch md:h-16">
          <Logo />
          <nav aria-label={t.header.categories} className="hidden items-stretch lg:flex">
            <Suspense fallback={<MainNavFallback />}>
              <MainNav />
            </Suspense>
          </nav>
          <Link
            href={ROUTES.cards}
            className="flex items-center px-3 text-sm whitespace-nowrap hover:bg-cell focus-visible:-outline-offset-2 sm:px-4 lg:hidden"
          >
            {t.common.products}
          </Link>
          <div className="hidden flex-1 border-l border-rule md:block">
            <HeaderSearch />
          </div>
          <LanguageSwitch className="hidden border-l border-rule md:flex" />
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
        {/* Điện thoại: hàng trên đã chật nên nút đổi ngôn ngữ nằm cạnh ô tìm kiếm. */}
        <div className="frame flex h-14 border-t border-rule md:hidden">
          <div className="min-w-0 flex-1">
            <HeaderSearch />
          </div>
          <LanguageSwitch className="flex border-l border-rule" />
        </div>
      </header>

      <main id="main" tabIndex={-1} className="frame flex flex-1 flex-col focus:outline-none">
        {children}
      </main>

      <Footer />
    </div>
  );
}
