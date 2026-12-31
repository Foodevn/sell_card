import type { Metadata } from "next";
import { Suspense } from "react";

import { useMessages } from "#i18n";
import { OrderLookupForm } from "@/components/order/order-lookup-form";
import { getMessages } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { common, meta } = await getMessages();
  return { title: common.trackOrder, description: meta.trackDescription };
}

// Tra cứu đơn: không cần đăng nhập. Đơn của tài khoản đang đăng nhập xem ở ROUTES.accountOrders (/account/orders).
export default function OrderLookupPage() {
  const t = useMessages();
  return (
    <>
      <div className="border-b border-rule px-4 py-5 sm:px-6">
        <h1 className="text-2xl leading-tight font-bold">{t.common.trackOrder}</h1>
        <p className="mt-1 max-w-[60ch] text-mute">{t.order.lookupIntro}</p>
      </div>
      <Suspense fallback={<div className="h-28" />}>
        <OrderLookupForm />
      </Suspense>
    </>
  );
}
