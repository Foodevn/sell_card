import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ProductForm } from "@/components/admin/product-form";
import { ROUTES } from "@/constants/routes";
import { productService } from "@/services/product.service";

export const metadata: Metadata = { title: "Thêm sản phẩm · Quản trị" };

export default function AdminNewProductPage() {
  return (
    <>
      <div className="border-b border-rule px-4 py-5 sm:px-6">
        <p className="font-mono text-xs text-mute">
          Quản trị /{" "}
          <Link href={ROUTES.adminProducts} className="hover:underline">
            Sản phẩm
          </Link>
        </p>
        <h1 className="mt-1 text-2xl leading-tight font-bold">Thêm sản phẩm</h1>
        <p className="mt-1 text-sm text-mute">Lưu xong thì sản phẩm lên cửa hàng ngay. Ảnh tải lên ở bước sau.</p>
      </div>
      <Suspense fallback={<p className="px-4 py-6 font-mono text-sm text-mute sm:px-6">Đang tải…</p>}>
        <NewProduct />
      </Suspense>
    </>
  );
}

async function NewProduct() {
  return (
    <div className="max-w-4xl">
      <ProductForm options={await productService.getFormOptions()} />
    </div>
  );
}
