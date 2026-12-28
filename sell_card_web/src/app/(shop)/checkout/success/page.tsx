import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { OrderStatusBadge } from "@/components/order/order-badges";
import { OrderItemList, OrderTotals } from "@/components/order/order-items";
import { paymentHint } from "@/components/order/order-tracking";
import { CopyButton } from "@/components/ui/copy-button";
import { PAYMENT_METHODS, SHIPPING_METHODS } from "@/constants/checkout";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";
import { formatDate, formatDateTime } from "@/lib/format";
import { normalizeOrderCode } from "@/models/dto/order.dto";
import { orderService } from "@/services/order.service";

export const metadata: Metadata = { title: "Đặt hàng thành công", robots: { index: false } };

// Trang sau khi đặt hàng: mã đơn, cách thanh toán, các bước tiếp theo, sản phẩm.
// Mở bằng mã đơn trên URL nên không hiện thông tin người nhận (xem service.getOrderConfirmation).
export default function CheckoutSuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  return (
    <Suspense fallback={<p className="px-4 py-10 font-mono text-sm text-mute sm:px-6">Đang tải đơn hàng…</p>}>
      <Confirmation searchParams={searchParams} />
    </Suspense>
  );
}

async function Confirmation({ searchParams }: { searchParams: PageProps<"/checkout/success">["searchParams"] }) {
  const raw = (await searchParams).code;
  const code = normalizeOrderCode(typeof raw === "string" ? raw : "");
  const order = code ? await orderService.getOrderConfirmation(code) : null;

  if (!order) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-24 text-center">
        <h1 className="text-xl font-bold">Không tìm thấy đơn hàng này.</h1>
        <p className="max-w-md text-mute">Kiểm tra lại mã đơn, hoặc tra cứu bằng mã đơn và số điện thoại.</p>
        <Link href={ROUTES.orderLookup} className="btn-primary mt-2">
          Tra cứu đơn hàng
        </Link>
      </div>
    );
  }

  const payment = PAYMENT_METHODS.find((method) => method.id === order.paymentMethod)?.label ?? order.paymentMethod;
  const shipping = SHIPPING_METHODS.find((method) => method.id === order.shippingMethod);
  const hint = paymentHint(order);
  const steps = [
    "Shop xác nhận đơn trong giờ làm việc (9:00–21:00). Trạng thái mới hiện ở trang tra cứu.",
    "Thẻ được kiểm tra lại tình trạng, bọc sleeve, toploader và đóng hộp chống cong.",
    `${order.preorderReleaseDate ? `Đơn có hàng đặt trước: shop giao từ ${formatDate(order.preorderReleaseDate)}, ` : "Giao "}` +
      `qua ${shipping?.label ?? "đơn vị vận chuyển"}${shipping ? `, thường ${shipping.eta}` : ""}${order.preorderReleaseDate ? " sau khi gửi" : ""}. ` +
      "Mã vận đơn hiện ở trang tra cứu.",
  ];

  return (
    <div className="grid flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_26rem]">
      <div className="flex flex-col border-rule lg:border-r">
        <div className="viewfinder flex flex-col items-start gap-4 border-b border-rule px-4 py-10 sm:px-8">
          <p className="flex items-center gap-2 font-mono text-xs text-mute">
            <span aria-hidden="true" className="tick" />
            Đặt lúc {formatDateTime(order.createdAt)}
          </p>
          <h1 className="text-3xl leading-tight font-bold">Đặt hàng thành công</h1>
          <p className="flex flex-wrap items-center gap-2 bg-slab px-3 py-2 font-mono text-white">
            <span className="text-[#bdbdbd]">Mã đơn</span>
            <span className="text-lg text-accent">{order.code}</span>
            <CopyButton value={order.code} label="mã đơn" className="text-white hover:bg-white/10" />
          </p>
          <p className="max-w-[60ch] text-mute">
            Giữ mã đơn này để tra cứu hoặc khi liên hệ shop qua hotline {SITE.hotline}.
          </p>
        </div>

        <section aria-labelledby="success-payment" className="border-b border-rule px-4 py-5 sm:px-8">
          <h2 id="success-payment" className="font-semibold">
            Thanh toán
          </h2>
          <p className="mt-1 text-sm">{payment}</p>
          {hint && <p className="mt-2 border-l-[3px] border-accent bg-cell px-3 py-2.5 text-sm">{hint}</p>}
        </section>

        <section aria-labelledby="success-next" className="px-4 py-5 sm:px-8">
          <h2 id="success-next" className="flex items-center gap-2 font-semibold">
            Tiếp theo <OrderStatusBadge status={order.status} />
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
              Theo dõi đơn hàng
            </Link>
            <Link href={ROUTES.cards} className="btn-secondary">
              Tiếp tục mua sắm
            </Link>
          </div>
        </section>
      </div>

      <aside aria-labelledby="success-items" className="border-t border-rule lg:border-t-0">
        <h2 id="success-items" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
          Đơn hàng ({order.items.reduce((sum, item) => sum + item.quantity, 0)} sản phẩm)
        </h2>
        <OrderItemList items={order.items} />
        <OrderTotals {...order} />
      </aside>
    </div>
  );
}
