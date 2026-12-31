import { useState, useTransition, type ChangeEvent } from "react";

import { IMAGE_ACCEPT, MAX_IMAGE_BYTES } from "@shared/constants/admin-products";
import type { AdminProductDto } from "@shared/models/dto/product.dto";
import { CardArt } from "@/components/card/card-art";
import { FormNotice } from "@/components/ui/form-notice";
import { useAdminProductActions, type ProductActionResult } from "@/hooks/use-admin-product-actions";
import { useRefresh } from "@/hooks/use-refresh";
import { useAdminMessages } from "@/i18n/messages";

const MAX_IMAGE_MB = MAX_IMAGE_BYTES / 1024 / 1024;

// Cột phải trang sản phẩm: ảnh (tải lên, xóa) và ẩn / mở bán cả sản phẩm.
export function ProductSide({ product }: { product: AdminProductDto }) {
  const { admin } = useAdminMessages();
  const text = admin.product;
  const actions = useAdminProductActions();
  const refresh = useRefresh();
  const [notice, setNotice] = useState<{ message: string; tone: "error" | "success" } | null>(null);
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<ProductActionResult>, success: string) {
    setNotice(null);
    startTransition(async () => {
      const result = await action();
      if (result.ok) await refresh();
      startTransition(() => {
        setNotice(result.ok ? { message: success, tone: "success" } : { message: result.error, tone: "error" });
      });
    });
  }

  function onPick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) {
      setNotice({ message: text.imageTooLarge(MAX_IMAGE_MB), tone: "error" });
      return;
    }
    run(() => actions.uploadImage(product.id, file), text.imageSaved);
  }

  return (
    <aside aria-label={text.imageAndStatus} className="flex flex-col gap-5 px-4 py-5 sm:px-6">
      <div className="mx-auto w-48">
        <CardArt card={product} sizes="192px" />
      </div>
      <div className="flex flex-col gap-2">
        <label className="btn-secondary min-h-11 cursor-pointer px-4 focus-within:outline-2 focus-within:outline-offset-2">
          {product.imageUrl ? text.replaceImage : text.uploadImage}
          <input type="file" accept={IMAGE_ACCEPT} disabled={pending} onChange={onPick} className="sr-only" />
        </label>
        <p className="text-xs text-mute">
          {text.imageRules(MAX_IMAGE_MB)}
          {!product.imageUrl && ` ${text.noImage}`}
        </p>
        {product.imageUrl && (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => actions.removeImage(product.id), text.imageRemoved)}
            className="min-h-11 self-start text-sm text-mute underline underline-offset-2 hover:text-ink"
          >
            {text.removeImage}
          </button>
        )}
      </div>

      <div className="flex flex-col gap-2 border-t border-rule pt-5">
        <p className="text-sm">{product.isActive ? text.visibleHint : text.hiddenHint}</p>
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            run(
              () => actions.setActive(product.id, !product.isActive),
              product.isActive ? text.hidden : text.shown,
            )
          }
          className="btn-secondary min-h-11 px-4"
        >
          {product.isActive ? text.hide : text.show}
        </button>
      </div>
      <FormNotice message={pending ? admin.saving : (notice?.message ?? null)} tone={pending ? "success" : notice?.tone} />
    </aside>
  );
}
