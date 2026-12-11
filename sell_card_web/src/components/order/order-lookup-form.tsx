"use client";

import { useSearchParams } from "next/navigation";
import type { FormEvent } from "react";

import { OrderTracking } from "@/components/order/order-tracking";
import { FormField, inputClass } from "@/components/ui/form-field";
import { FormNotice } from "@/components/ui/form-notice";
import { ORDER_CODE_PATTERN } from "@/constants/orders";
import { useFormValidation, type FieldErrors } from "@/hooks/use-form-validation";
import { useOrderLookup } from "@/hooks/use-order-lookup";
import { isValidPhone, normalizePhone, PHONE_ERROR } from "@/lib/validation";
import { normalizeOrderCode } from "@/models/dto/order.dto";

// Tra cứu đơn không cần đăng nhập: mã đơn + số điện thoại người nhận (phải khớp cả hai).
// Mã đơn điền sẵn nếu có ?code= trên URL (link từ trang đặt hàng thành công). Bọc trong <Suspense>.

type Field = "code" | "phone";

function validate(data: FormData): FieldErrors<Field> {
  const found: FieldErrors<Field> = {};
  const code = normalizeOrderCode(String(data.get("code") ?? ""));
  if (!code) found.code = "Nhập mã đơn.";
  else if (!ORDER_CODE_PATTERN.test(code)) found.code = "Mã đơn có dạng CV261209-042 (có trong email hoặc tin nhắn xác nhận).";
  const phone = String(data.get("phone") ?? "").trim();
  if (!phone) found.phone = "Nhập số điện thoại người nhận.";
  else if (!isValidPhone(phone)) found.phone = PHONE_ERROR;
  return found;
}

export function OrderLookupForm() {
  const initialCode = useSearchParams().get("code") ?? "";
  const { order, error, pending, lookup } = useOrderLookup();
  const { errors, check, recheck } = useFormValidation(validate);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!check(form)) return;
    const data = new FormData(form);
    lookup(normalizeOrderCode(String(data.get("code"))), normalizePhone(String(data.get("phone"))));
  }

  return (
    <div className="flex flex-col">
      <form
        noValidate
        onSubmit={onSubmit}
        onChange={(event) => recheck(event.currentTarget)}
        className="grid gap-4 px-4 py-5 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-start"
      >
        <FormField id="lookup-code" label="Mã đơn" error={errors.code}>
          {(props) => (
            <input
              {...props}
              name="code"
              defaultValue={initialCode}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="CV261209-042"
              className={`${inputClass(errors.code)} font-mono uppercase`}
            />
          )}
        </FormField>
        <FormField id="lookup-phone" label="Số điện thoại người nhận" error={errors.phone}>
          {(props) => (
            <input {...props} name="phone" type="tel" inputMode="tel" autoComplete="tel" className={inputClass(errors.phone)} />
          )}
        </FormField>
        <button type="submit" disabled={pending} className="btn-primary w-full md:mt-[1.625rem] md:w-auto">
          {pending ? "Đang tra cứu…" : "Tra cứu"}
        </button>
      </form>
      <div className={error ? "px-4 pb-5 sm:px-6" : "px-4 sm:px-6"}>
        <FormNotice message={error} />
      </div>
      {order && <OrderTracking order={order} />}
    </div>
  );
}
