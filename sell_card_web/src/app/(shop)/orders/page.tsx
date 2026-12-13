import type { Metadata } from "next";
import { Suspense } from "react";

import { OrderLookupForm } from "@/components/order/order-lookup-form";
import { SITE } from "@/constants/site";

export const metadata: Metadata = {
  title: "Tra cứu đơn hàng",
  description: "Xem tình trạng đơn, mã vận đơn và lịch sử giao hàng bằng mã đơn và số điện thoại.",
};

// Tra cứu đơn: không cần đăng nhập. Đơn của tài khoản đang đăng nhập xem ở ROUTES.accountOrders (/account/orders).
export default function OrderLookupPage() {
  return (
    <>
      <div className="border-b border-rule px-4 py-5 sm:px-6">
        <h1 className="text-2xl leading-tight font-bold">Tra cứu đơn hàng</h1>
        <p className="mt-1 max-w-[60ch] text-mute">
          Nhập mã đơn (trong email hoặc tin nhắn xác nhận) và số điện thoại người nhận. Cần hỗ trợ thì gọi {SITE.hotline}.
        </p>
      </div>
      <Suspense fallback={<div className="h-28" />}>
        <OrderLookupForm />
      </Suspense>
    </>
  );
}
