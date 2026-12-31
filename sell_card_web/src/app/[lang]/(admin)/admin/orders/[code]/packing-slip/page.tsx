import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { useAdminMessages } from "#i18n";
import { PrintButton } from "@/components/admin/print-button";
import { PAYMENT_METHOD_SHORT_LABELS, SHIPPING_METHOD_LABELS } from "@/constants/checkout";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";
import { getAdminMessages } from "@/i18n/server";
import { orderItemSpec } from "@/lib/card";
import { formatPhone } from "@/lib/format";
import { orderService } from "@/services/order.service";

// Phiếu đóng gói: in khổ A5/A4, bỏ vào hộp hoặc dán ngoài. Có ô tick từng món khi soạn hàng,
// số tiền thu hộ nếu COD. Header quản trị được ẩn khi in (print:hidden trong AdminLayout).

export async function generateMetadata({ params }: PageProps<"/[lang]/admin/orders/[code]/packing-slip">) {
  const [{ admin }, { code }] = await Promise.all([getAdminMessages(), params]);
  return { title: admin.slip.title(decodeURIComponent(code)) };
}

export default function PackingSlipPage({ params }: PageProps<"/[lang]/admin/orders/[code]/packing-slip">) {
  const { admin } = useAdminMessages();
  return (
    <Suspense fallback={<p className="px-4 py-10 font-mono text-sm text-mute sm:px-6">{admin.slip.loading}</p>}>
      {params.then(({ code }) => (
        <PackingSlip code={decodeURIComponent(code)} />
      ))}
    </Suspense>
  );
}

async function PackingSlip({ code }: { code: string }) {
  const [t, order] = await Promise.all([getAdminMessages(), orderService.getOrder(code)]);
  if (!order) notFound();
  const { order: orderText, slip: text } = t.admin;

  const codAmount = order.paymentMethod === "cod" && order.paymentStatus === "unpaid" ? order.totalVnd : 0;

  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-4 py-4 print:hidden sm:px-6">
        <Link href={ROUTES.adminOrder(order.code)} className="font-mono text-sm underline underline-offset-2">
          {text.back(order.code)}
        </Link>
        <PrintButton label={text.print} />
      </div>

      <article className="mx-auto my-6 w-full max-w-[42rem] border border-ink bg-white p-6 text-ink print:my-0 print:max-w-none print:border-0 print:p-0">
        <header className="flex items-start justify-between gap-4 border-b-2 border-ink pb-4">
          <div>
            <p translate="no" className="font-pixel text-xl leading-none">
              {SITE.wordmark}
            </p>
            <p className="mt-1 text-xs">Hotline {SITE.hotline}</p>
          </div>
          <div className="text-right">
            <p className="font-mono text-xs">{text.heading}</p>
            <p className="font-mono text-2xl font-bold">{order.code}</p>
            <p className="tabular font-mono text-xs">{t.format.dateTime(order.createdAt)}</p>
          </div>
        </header>

        <section aria-label={orderText.recipient} className="grid gap-4 border-b border-ink py-4 sm:grid-cols-2">
          <div>
            <p className="font-mono text-xs">{orderText.recipient}</p>
            <p className="text-lg font-bold">{order.recipient.fullName}</p>
            <p className="tabular font-mono">{formatPhone(order.recipient.phone)}</p>
            <p className="mt-1 text-sm">
              {order.recipient.address}, {order.recipient.province}
            </p>
          </div>
          <div className="flex flex-col gap-1 sm:items-end sm:text-right">
            <p className="font-mono text-xs">{orderText.shipping}</p>
            <p className="font-semibold">{SHIPPING_METHOD_LABELS[order.shippingMethod]}</p>
            {order.trackingNumber && <p className="font-mono text-sm">{order.trackingNumber}</p>}
            <p className="mt-2 font-mono text-xs">{orderText.cod}</p>
            <p className="tabular text-2xl font-bold">{t.format.vnd(codAmount)}</p>
            <p className="font-mono text-xs">{PAYMENT_METHOD_SHORT_LABELS[order.paymentMethod]}</p>
          </div>
        </section>

        {order.preorderReleaseDate && (
          <p className="border-b border-ink py-3 text-sm font-semibold">
            {text.preorderNote(t.format.date(order.preorderReleaseDate))}
          </p>
        )}

        <section aria-label={text.product} className="py-4">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-ink text-left font-mono text-xs">
                <th scope="col" className="w-8 py-2 font-normal">
                  <span className="sr-only">{text.picked}</span>
                </th>
                <th scope="col" className="py-2 font-normal">
                  {text.product}
                </th>
                <th scope="col" className="py-2 font-normal">
                  {text.condition}
                </th>
                <th scope="col" className="py-2 text-right font-normal">
                  {text.quantity}
                </th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.listingId} className="border-b border-rule">
                  <td className="py-2.5 align-top">
                    <span aria-hidden="true" className="mt-0.5 block size-4 border-2 border-ink" />
                  </td>
                  <td className="py-2.5 pr-3 align-top">
                    <span translate="no" className="block font-semibold">
                      {item.name}
                    </span>
                    <span translate="no" className="block font-mono text-xs">
                      {orderItemSpec(item, t)}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 align-top font-mono">{item.gradeLabel ?? item.condition ?? text.sealedOrNew}</td>
                  <td className="tabular py-2.5 text-right align-top font-mono text-base font-bold">{item.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {order.customerNote && (
          <p className="border border-ink p-3 text-sm">
            <span className="font-semibold">{text.customerNote}</span> {order.customerNote}
          </p>
        )}

        <footer className="mt-4 border-t-2 border-ink pt-3 text-xs">
          {order.insuranceVnd > 0 ? text.careInsured : text.care}
        </footer>
      </article>
    </div>
  );
}
