"use client";

import Link from "next/link";

import { useMessages } from "#i18n";
import { CartIcon } from "@/components/ui/icons";
import { ROUTES } from "@/constants/routes";
import { useCart } from "@/hooks/use-cart";

// Nút giỏ hàng trên header (header dính trên cùng nên nút luôn trong tầm tay).
export function CartButton() {
  const { count } = useCart();
  const { header } = useMessages();

  return (
    <Link
      href={ROUTES.cart}
      aria-label={count > 0 ? header.cartWith(count) : header.cartEmpty}
      className="flex h-full items-center gap-2 px-3 font-mono text-sm hover:bg-cell focus-visible:-outline-offset-2 sm:px-5"
    >
      <CartIcon />
      <span className="hidden sm:inline">{header.cart}</span>
      {count > 0 && <span className="tabular min-w-6 bg-accent px-1.5 text-center text-xs leading-6 font-semibold">{count}</span>}
    </Link>
  );
}
