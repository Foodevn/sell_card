import type { Metadata } from "next";
import { Suspense } from "react";

import { useMessages } from "#i18n";
import { CartSkeleton } from "@/components/cart/cart-view";
import { CheckoutForm } from "@/components/cart/checkout-form";
import { getMessages } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getMessages()).checkout.title };
}

export default function CheckoutPage() {
  const t = useMessages();
  return (
    <>
      <h1 className="border-b border-rule px-4 py-5 text-2xl font-bold sm:px-6">{t.checkout.title}</h1>
      <Suspense fallback={<CartSkeleton />}>
        <CheckoutForm />
      </Suspense>
    </>
  );
}
