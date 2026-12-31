import { useState, useTransition, type FormEvent } from "react";

import type { CardSetOption } from "@shared/models/product.model";
import { FormNotice } from "@/components/ui/form-notice";
import { useAdminProductActions } from "@/hooks/use-admin-product-actions";
import { useRefresh } from "@/hooks/use-refresh";
import { useAdminMessages } from "@/i18n/messages";

// Sửa tên và ngày phát hành của set. Ngày phát hành quyết định hàng đặt trước, nên shop dời ngày thì sửa ở đây.

const inputClass = "min-h-11 w-full border border-rule bg-cell px-3 text-base font-normal";
const labelClass = "flex flex-col gap-1.5 text-sm font-semibold";

export function SetEditor({ set }: { set: CardSetOption }) {
  const { admin } = useAdminMessages();
  const actions = useAdminProductActions();
  const refresh = useRefresh();
  const [notice, setNotice] = useState<{ message: string; tone: "error" | "success" } | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    setNotice(null);
    startTransition(async () => {
      const result = await actions.updateSet(set.id, { name: text("name"), releaseDate: text("releaseDate") || null });
      if (result.ok) await refresh();
      startTransition(() => {
        setNotice(result.ok ? { message: admin.product.setSaved, tone: "success" } : { message: result.error, tone: "error" });
      });
    });
  }

  return (
    <section aria-labelledby="set-title" className="border-t border-rule px-4 py-5 sm:px-6">
      <h2 id="set-title" className="text-lg font-bold">
        {admin.product.setTitle(set.code)}
      </h2>
      <p className="mt-1 text-sm text-mute">{admin.product.setHint}</p>
      <form onSubmit={onSubmit} className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem_auto] sm:items-end">
        <label className={labelClass}>
          {admin.product.setName}
          <input key={set.name} name="name" required maxLength={150} defaultValue={set.name} autoComplete="off" className={inputClass} />
        </label>
        <label className={labelClass}>
          {admin.product.releaseDate}
          <input
            key={set.releaseDate}
            name="releaseDate"
            type="date"
            defaultValue={set.releaseDate ?? ""}
            className={inputClass}
          />
        </label>
        <button type="submit" disabled={pending} className="btn-secondary min-h-11 px-4">
          {admin.product.saveSet}
        </button>
      </form>
      <div className="mt-3">
        <FormNotice message={notice?.message ?? null} tone={notice?.tone} />
      </div>
    </section>
  );
}
