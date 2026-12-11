import type { Metadata } from "next";
import { Suspense } from "react";

import { CartSkeleton, CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = { title: "Giỏ hàng" };

export default function CartPage() {
  return (
    <>
      <h1 className="border-b border-rule px-4 py-5 text-2xl font-bold sm:px-6">Giỏ hàng</h1>
      <Suspense fallback={<CartSkeleton />}>
        <CartView />
      </Suspense>
    </>
  );
}
