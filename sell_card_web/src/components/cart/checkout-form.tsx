"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useId, useRef, useState, useTransition, type ComponentProps, type FormEvent } from "react";
import { browser } from "react-dom";

import { lineMeta } from "@/components/cart/cart-view";
import { PreorderNote } from "@/components/order/preorder-note";
import { FormField, inputClass } from "@/components/ui/form-field";
import {
  CHECKOUT_PAYMENT_METHODS,
  SHIPPING_INSURANCE_RATE,
  SHIPPING_METHODS,
  isPaymentMethodId,
  type ShippingMethodId,
} from "@/constants/checkout";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";
import { useCart } from "@/hooks/use-cart";
import { useOrders } from "@/hooks/use-orders";
import { cx, formatDate, formatVnd } from "@/lib/format";
import { isValidPhone, normalizePhone, PHONE_ERROR } from "@/lib/validation";

// Thanh toán: bỏ gần hết trang trí. Kiểm tra khi bấm "Đặt hàng": lỗi hiện ngay dưới ô,
// có bảng tóm tắt lỗi ở đầu form (được focus) và giữ nguyên mọi giá trị đã nhập.

type FieldName = "fullName" | "phone" | "province" | "address";

function validate(data: FormData): Partial<Record<FieldName, string>> {
  const value = (name: FieldName) => String(data.get(name) ?? "").trim();
  const errors: Partial<Record<FieldName, string>> = {};
  if (!value("fullName")) errors.fullName = "Nhập họ tên người nhận.";
  const phone = normalizePhone(value("phone"));
  if (!phone) errors.phone = "Nhập số điện thoại để shipper liên hệ.";
  else if (!isValidPhone(phone)) errors.phone = PHONE_ERROR;
  if (!value("province")) errors.province = "Nhập tỉnh / thành phố.";
  if (!value("address")) errors.address = "Nhập số nhà, đường, phường / xã.";
  return errors;
}

const FIELD_LABELS: Record<FieldName, string> = {
  fullName: "Họ tên",
  phone: "Số điện thoại",
  province: "Tỉnh / thành phố",
  address: "Địa chỉ",
};

/** Ô nhập của form thanh toán: id dạng checkout-<name> để bảng tóm tắt lỗi link tới được. */
function Field({ name, ...props }: Omit<ComponentProps<typeof FormField>, "id"> & { name: string }) {
  return <FormField id={`checkout-${name}`} {...props} />;
}

export function CheckoutForm() {
  use(browser("Giỏ hàng được lưu trong localStorage của trình duyệt."));
  const { lines, subtotalVnd, clear } = useCart();
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [shippingId, setShippingId] = useState<ShippingMethodId>("ghn");
  const [insured, setInsured] = useState(subtotalVnd >= SITE.insuranceThresholdVnd);
  const [notice, setNotice] = useState<string | null>(null);
  const [placing, startPlacing] = useTransition();
  const { placeOrder } = useOrders();
  const router = useRouter();
  const [dirty, setDirty] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const groupId = useId();

  // Đã nhập thông tin nhận hàng mà đóng tab / tải lại: trình duyệt hỏi lại trước khi rời trang.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 px-4 py-20 text-center">
        <p className="text-lg font-semibold">Chưa có gì để thanh toán.</p>
        <Link href={ROUTES.cards} className="btn-primary mt-2">
          Xem sản phẩm
        </Link>
      </div>
    );
  }

  const shipping = SHIPPING_METHODS.find((method) => method.id === shippingId) ?? SHIPPING_METHODS[0];
  const insuranceVnd = insured ? Math.round((subtotalVnd * SHIPPING_INSURANCE_RATE) / 1000) * 1000 : 0;
  const totalVnd = subtotalVnd + shipping.feeVnd + insuranceVnd;
  const releaseDate = lines.map((line) => line.preorderReleaseDate ?? "").sort().at(-1) || null;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate(new FormData(event.currentTarget));
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setNotice(null);
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const payment = text("payment");
    setNotice(null);
    startPlacing(async () => {
      // Server tính lại giá và giữ hàng; lỗi (hết hàng, giá đã đổi...) hiện dưới nút đặt hàng (xem hooks/use-orders.ts).
      const result = await placeOrder({
        recipient: {
          fullName: text("fullName"),
          phone: normalizePhone(text("phone")),
          province: text("province"),
          address: text("address"),
        },
        note: text("note") || null,
        lines: lines.map((line) => ({ listingId: line.listingId, quantity: line.quantity })),
        shippingMethod: shippingId,
        insured,
        paymentMethod: isPaymentMethodId(payment) ? payment : "cod",
      });
      if (!result.ok) {
        setNotice(result.error);
        return;
      }
      setDirty(false);
      clear();
      router.push(ROUTES.checkoutSuccess(result.code));
    });
  }

  const errorEntries = Object.entries(errors) as Array<[FieldName, string]>;

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      onChange={(event) => {
        setDirty(true);
        // Ô đang báo lỗi: kiểm tra lại khi người dùng sửa, lỗi mất ngay khi giá trị hợp lệ.
        if (errorEntries.length === 0) return;
        const fresh = validate(new FormData(event.currentTarget));
        setErrors((current) =>
          Object.fromEntries(
            Object.keys(current)
              .filter((name) => fresh[name as FieldName])
              .map((name) => [name, fresh[name as FieldName]]),
          ),
        );
      }}
      className="grid flex-1 lg:grid-cols-[minmax(0,1fr)_24rem]"
    >
      <div className="flex flex-col gap-8 px-4 py-6 sm:px-6 lg:border-r lg:border-rule">
        {errorEntries.length > 0 && (
          <div ref={summaryRef} tabIndex={-1} role="alert" className="border-2 border-sold p-4 focus:outline-none">
            <p className="font-semibold">Cần sửa {errorEntries.length} mục trước khi đặt hàng:</p>
            <ul className="mt-2 list-disc pl-5 text-sm">
              {errorEntries.map(([name, message]) => (
                <li key={name}>
                  <a href={`#checkout-${name}`} className="underline underline-offset-2">
                    {FIELD_LABELS[name]}: {message}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-4 text-lg font-bold">Người nhận</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="fullName" label="Họ tên" error={errors.fullName}>
              {(props) => <input {...props} name="fullName" autoComplete="name" className={inputClass(errors.fullName)} />}
            </Field>
            <Field name="phone" label="Số điện thoại" error={errors.phone}>
              {(props) => (
                <input {...props} name="phone" type="tel" inputMode="tel" autoComplete="tel" className={inputClass(errors.phone)} />
              )}
            </Field>
          </div>
          <Field name="province" label="Tỉnh / thành phố" error={errors.province}>
            {(props) => (
              <input {...props} name="province" autoComplete="address-level1" className={inputClass(errors.province)} />
            )}
          </Field>
          <Field name="address" label="Địa chỉ" hint="Số nhà, tên đường, phường / xã." error={errors.address}>
            {(props) => (
              <input {...props} name="address" autoComplete="street-address" className={inputClass(errors.address)} />
            )}
          </Field>
          <Field name="note" label="Ghi chú cho shop (không bắt buộc)">
            {(props) => <textarea {...props} name="note" rows={2} className={cx(inputClass(), "py-2")} />}
          </Field>
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-lg font-bold">Giao hàng</legend>
          <div className="flex flex-col border border-rule">
            {SHIPPING_METHODS.map((method) => (
              <label
                key={method.id}
                className={cx(
                  "flex min-h-14 cursor-pointer items-center gap-3 border-b border-rule px-4 last:border-b-0 hover:bg-cell",
                  shippingId === method.id && "bg-cell shadow-[inset_3px_0_0_var(--color-accent)]",
                )}
              >
                <input
                  type="radio"
                  name={`${groupId}-shipping`}
                  checked={shippingId === method.id}
                  onChange={() => setShippingId(method.id)}
                  className="size-4 accent-ink"
                />
                <span className="flex-1">
                  <span className="font-semibold">{method.label}</span>
                  <span className="ml-2 text-sm text-mute">{method.eta}</span>
                </span>
                <span className="tabular text-sm">{formatVnd(method.feeVnd)}</span>
              </label>
            ))}
          </div>
          <label className="mt-3 flex min-h-11 cursor-pointer items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={insured}
              onChange={(event) => setInsured(event.target.checked)}
              className="mt-0.5 size-[18px] flex-none accent-ink"
            />
            <span>
              Bảo hiểm vận chuyển ({(SHIPPING_INSURANCE_RATE * 100).toLocaleString("vi-VN")}% giá trị hàng). Nên chọn với đơn từ{" "}
              {formatVnd(SITE.insuranceThresholdVnd)}.
            </span>
          </label>
          <p className="mt-1 text-xs text-mute">Phí giao hàng đang là phí ước tính.</p>
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-lg font-bold">Thanh toán</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {CHECKOUT_PAYMENT_METHODS.map((method, index) => (
              <label
                key={method.id}
                className="flex min-h-12 cursor-pointer items-center gap-3 border border-rule px-4 text-sm hover:bg-cell has-checked:border-ink has-checked:bg-cell"
              >
                <input type="radio" name="payment" value={method.id} defaultChecked={index === 0} className="size-4 accent-ink" />
                {method.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <aside
        aria-labelledby="checkout-summary"
        className="flex flex-col gap-4 border-t border-rule px-4 py-6 sm:px-6 lg:sticky lg:top-[var(--header-h)] lg:self-start lg:border-t-0"
      >
        <h2 id="checkout-summary" className="font-semibold">
          Đơn hàng
        </h2>
        <ul className="flex flex-col gap-3 text-sm">
          {lines.map((line) => (
            <li key={line.listingId} className="flex justify-between gap-3">
              <span className="min-w-0">
                <span className="block font-medium">
                  {line.name} × {line.quantity}
                </span>
                <span className="block font-mono text-xs break-words text-mute">{lineMeta(line)}</span>
              </span>
              <span className="tabular">{formatVnd(line.priceVnd * line.quantity)}</span>
            </li>
          ))}
        </ul>
        {releaseDate && (
          <PreorderNote>
            Đơn có hàng đặt trước nên cả đơn giao từ {formatDate(releaseDate)}. Muốn nhận hàng có sẵn trước thì đặt thành hai
            đơn.
          </PreorderNote>
        )}
        <dl className="flex flex-col gap-2 border-t border-rule pt-3 text-sm">
          <div className="flex justify-between">
            <dt>Tạm tính</dt>
            <dd className="tabular">{formatVnd(subtotalVnd)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Giao hàng ({shipping.label})</dt>
            <dd className="tabular">{formatVnd(shipping.feeVnd)}</dd>
          </div>
          {insured && (
            <div className="flex justify-between">
              <dt>Bảo hiểm</dt>
              <dd className="tabular">{formatVnd(insuranceVnd)}</dd>
            </div>
          )}
        </dl>
        <div className="flex items-baseline justify-between border-t border-ink pt-3">
          <span className="font-semibold">Tổng thanh toán</span>
          <span className="tabular text-2xl font-bold">{formatVnd(totalVnd)}</span>
        </div>
        <button type="submit" disabled={placing} className="btn-primary w-full">
          {placing ? "Đang gửi đơn…" : "Đặt hàng"}
        </button>
        <p role="status" className="text-sm">
          {notice}
        </p>
        <Link href={ROUTES.cart} className="text-center text-sm underline underline-offset-2">
          Quay lại giỏ hàng
        </Link>
      </aside>
    </form>
  );
}
