"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ChangeEvent } from "react";

import { CardArt } from "@/components/card/card-art";
import { FormNotice } from "@/components/ui/form-notice";
import { IMAGE_ACCEPT, MAX_IMAGE_BYTES } from "@/constants/admin-products";
import { useAdminProductActions, type ProductActionResult } from "@/hooks/use-admin-product-actions";
import type { AdminProductDto } from "@/models/dto/product.dto";

// Cột phải trang sản phẩm: ảnh (tải lên, xóa) và ẩn / mở bán cả sản phẩm.
export function ProductSide({ product }: { product: AdminProductDto }) {
  const actions = useAdminProductActions();
  const router = useRouter();
  const [notice, setNotice] = useState<{ message: string; tone: "error" | "success" } | null>(null);
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<ProductActionResult>, success: string) {
    setNotice(null);
    startTransition(async () => {
      const result = await action();
      startTransition(() => {
        setNotice(result.ok ? { message: success, tone: "success" } : { message: result.error, tone: "error" });
        if (result.ok) router.refresh();
      });
    });
  }

  function onPick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) {
      setNotice({ message: `Ảnh nặng tối đa ${MAX_IMAGE_BYTES / 1024 / 1024} MB.`, tone: "error" });
      return;
    }
    run(() => actions.uploadImage(product.id, file), "Đã lưu ảnh.");
  }

  return (
    <aside aria-label="Ảnh và trạng thái" className="flex flex-col gap-5 px-4 py-5 sm:px-6">
      <div className="mx-auto w-48">
        <CardArt card={product} sizes="192px" />
      </div>
      <div className="flex flex-col gap-2">
        <label className="btn-secondary min-h-11 cursor-pointer px-4 focus-within:outline-2 focus-within:outline-offset-2">
          {product.imageUrl ? "Thay ảnh" : "Tải ảnh lên"}
          <input type="file" accept={IMAGE_ACCEPT} disabled={pending} onChange={onPick} className="sr-only" />
        </label>
        <p className="text-xs text-mute">
          JPG, PNG hoặc WebP, tối đa {MAX_IMAGE_BYTES / 1024 / 1024} MB.
          {!product.imageUrl && " Chưa có ảnh thì cửa hàng hiện hình vẽ tạm như trên."}
        </p>
        {product.imageUrl && (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => actions.removeImage(product.id), "Đã xóa ảnh.")}
            className="min-h-11 self-start text-sm text-mute underline underline-offset-2 hover:text-ink"
          >
            Xóa ảnh
          </button>
        )}
      </div>

      <div className="flex flex-col gap-2 border-t border-rule pt-5">
        <p className="text-sm">
          {product.isActive
            ? "Khách đang thấy sản phẩm này. Ẩn đi thì không đặt mới được, đơn đã đặt vẫn xử lý bình thường."
            : "Khách không thấy sản phẩm này. Mở bán thì sản phẩm hiện lại trên cửa hàng."}
        </p>
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            run(
              () => actions.setActive(product.id, !product.isActive),
              product.isActive ? "Đã ẩn sản phẩm." : "Đã mở bán sản phẩm.",
            )
          }
          className="btn-secondary min-h-11 px-4"
        >
          {product.isActive ? "Ẩn sản phẩm" : "Mở bán"}
        </button>
      </div>
      <FormNotice message={pending ? "Đang lưu…" : (notice?.message ?? null)} tone={pending ? "success" : notice?.tone} />
    </aside>
  );
}
