import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { useAdminMessages } from "#i18n";
import { ProductForm } from "@/components/admin/product-form";
import { ROUTES } from "@/constants/routes";
import { getAdminMessages } from "@/i18n/server";
import { productService } from "@/services/product.service";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getAdminMessages();
  return { title: t.admin.title(t.admin.products.add) };
}

export default function AdminNewProductPage() {
  const { admin } = useAdminMessages();
  return (
    <>
      <div className="border-b border-rule px-4 py-5 sm:px-6">
        <p className="font-mono text-xs text-mute">
          {admin.admin} /{" "}
          <Link href={ROUTES.adminProducts} className="hover:underline">
            {admin.products.title}
          </Link>
        </p>
        <h1 className="mt-1 text-2xl leading-tight font-bold">{admin.products.add}</h1>
        <p className="mt-1 text-sm text-mute">{admin.product.newIntro}</p>
      </div>
      <Suspense fallback={<p className="px-4 py-6 font-mono text-sm text-mute sm:px-6">{admin.loading}</p>}>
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
