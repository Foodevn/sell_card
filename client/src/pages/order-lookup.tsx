import { OrderLookupForm } from "@/components/order/order-lookup-form";
import { useTitle } from "@/hooks/use-title";
import { useMessages } from "@/i18n/messages";

// Tra cứu đơn: không cần đăng nhập. Đơn của tài khoản đang đăng nhập xem ở ROUTES.accountOrders (/account/orders).
export function Component() {
  const t = useMessages();
  useTitle(t.common.trackOrder);
  return (
    <>
      <div className="border-b border-rule px-4 py-5 sm:px-6">
        <h1 className="text-2xl leading-tight font-bold">{t.common.trackOrder}</h1>
        <p className="mt-1 max-w-[60ch] text-mute">{t.order.lookupIntro}</p>
      </div>
      <OrderLookupForm />
    </>
  );
}
