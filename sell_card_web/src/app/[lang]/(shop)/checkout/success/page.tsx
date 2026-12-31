import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { useMessages } from "#i18n";
import { OrderStatusBadge } from "@/components/order/order-badges";
import { OrderItemList, OrderTotals } from "@/components/order/order-items";
import { paymentHint } from "@/components/order/order-tracking";
import { CopyButton } from "@/components/ui/copy-button";
import { SHIPPING_METHOD_LABELS } from "@/constants/checkout";
import { ROUTES } from "@/constants/routes";
import { getMessages } from "@/i18n/server";
import { normalizeOrderCode } from "@/models/dto/order.dto";
import { orderService } from "@/services/order.service";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getMessages()).checkout.success, robots: { index: false } };
}

// Trang sau khi đặt hàng: mã đơn, cách thanh toán, các bước tiếp theo, sản phẩm.
// Mở bằng mã đơn trên URL nên không hiện thông tin người nhận (xem service.getOrderConfirmation).
export default function CheckoutSuccessPage({ searchParams }: PageProps<"/[lang]/checkout/success">) {
  const t = useMessages();
  return (
    <Suspense fallback={<p className="px-4 py-10 font-mono text-sm text-mute sm:px-6">{t.common.loadingOrder}</p>}>
      <Confirmation searchParams={searchParams} />
    </Suspense>
  );
}

async function Confirmation({ searchParams }: { searchParams: PageProps<"/[lang]/checkout/success">["searchParams"] }) {
  const t = await getMessages();
  const raw = (await searchParams).code;
  const code = normalizeOrderCode(typeof raw === "string" ? raw : "");
  const order = code ? await orderService.getOrderConfirmation(code) : null;

  if (!order) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-24 text-center">
        <h1 className="text-xl font-bold">{t.checkout.orderNotFound}</h1>
        <p className="max-w-md text-mute">{t.checkout.orderNotFoundHint}</p>
        <Link href={ROUTES.orderLookup} className="btn-primary mt-2">
          {t.common.trackOrder}
        </Link>
      </div>
    );
  }

  const carrier = SHIPPING_METHOD_LABELS[order.shippingMethod];
  const eta = t.shippingEta[order.shippingMethod];
  const hint = paymentHint(order, t);
  const steps = [
    t.checkout.stepConfirm,
    t.checkout.stepPack,
    order.preorderReleaseDate
      ? t.checkout.stepShipPreorder(t.format.date(order.preorderReleaseDate), carrier, eta)
      : t.checkout.stepShip(carrier, eta),
  ];

  return (
    <div className="grid flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_26rem]">
      <div className="flex flex-col border-rule lg:border-r">
        <div className="viewfinder flex flex-col items-start gap-4 border-b border-rule px-4 py-10 sm:px-8">
          <p className="flex items-center gap-2 font-mono text-xs text-mute">
            <span aria-hidden="true" className="tick" />
            {t.order.placedAt(t.format.dateTime(order.createdAt))}
          </p>
          <h1 className="text-3xl leading-tight font-bold">{t.checkout.success}</h1>
          <p className="flex flex-wrap items-center gap-2 bg-slab px-3 py-2 font-mono text-white">
            <span className="text-[#bdbdbd]">{t.checkout.orderCode}</span>
            <span className="text-lg text-accent">{order.code}</span>
            <CopyButton value={order.code} label={t.copy.orderCode} className="text-white hover:bg-white/10" />
          </p>
          <p className="max-w-[60ch] text-mute">{t.checkout.keepCode}</p>
        </div>

        <section aria-labelledby="success-payment" className="border-b border-rule px-4 py-5 sm:px-8">
          <h2 id="success-payment" className="font-semibold">
            {t.checkout.payment}
          </h2>
          <p className="mt-1 text-sm">{t.paymentMethods[order.paymentMethod]}</p>
          {hint && <p className="mt-2 border-l-[3px] border-accent bg-cell px-3 py-2.5 text-sm">{hint}</p>}
        </section>

        <section aria-labelledby="success-next" className="px-4 py-5 sm:px-8">
          <h2 id="success-next" className="flex items-center gap-2 font-semibold">
            {t.checkout.next} <OrderStatusBadge status={order.status} />
          </h2>
          <ol className="mt-3 flex flex-col gap-3">
            {steps.map((step, index) => (
              <li key={step} className="flex gap-3 text-sm">
                <span aria-hidden="true" className="tabular grid size-6 flex-none place-items-center border border-ink font-mono text-xs">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`${ROUTES.orderLookup}?code=${encodeURIComponent(order.code)}`} className="btn-primary">
              {t.checkout.follow}
            </Link>
            <Link href={ROUTES.cards} className="btn-secondary">
              {t.common.continueShopping}
            </Link>
          </div>
        </section>
      </div>

      <aside aria-labelledby="success-items" className="border-t border-rule lg:border-t-0">
        <h2 id="success-items" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
          {t.checkout.orderWith(order.items.reduce((sum, item) => sum + item.quantity, 0))}
        </h2>
        <OrderItemList items={order.items} />
        <OrderTotals {...order} />
      </aside>
    </div>
  );
}
