import type { Metadata } from "next";
import { Suspense } from "react";

import { CartSkeleton } from "@/components/cart/cart-view";
import { CheckoutForm } from "@/components/cart/checkout-form";

export const metadata: Metadata = { title: "Thanh toán" };

export default function CheckoutPage() {
  return (
    <>
      <h1 className="border-b border-rule px-4 py-5 text-2xl font-bold sm:px-6">Thanh toán</h1>
      <Suspense fallback={<CartSkeleton />}>
        <CheckoutForm />
      </Suspense>
    </>
  );
}
