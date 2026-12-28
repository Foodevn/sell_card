import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ListingEditor } from "@/components/admin/listing-editor";
import { ProductForm } from "@/components/admin/product-form";
import { SetEditor } from "@/components/admin/set-editor";
import { ProductSide } from "@/components/admin/product-side";
import { Badge } from "@/components/ui/badge";
import { INVENTORY_TYPE_LABELS } from "@/constants/admin-products";
import { ROUTES } from "@/constants/routes";
import { cardSpecLine } from "@/lib/card";
import { cx, formatDateTime, formatVnd } from "@/lib/format";
import type { InventoryChangeDto } from "@/models/dto/product.dto";
import { productService } from "@/services/product.service";

// Chi tiết sản phẩm: giá và tồn kho từng tình trạng, thông tin, lịch sử kho, ảnh, ẩn / mở bán.

export async function generateMetadata({ params }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  const product = await productService.getProduct(id);
  return { title: product ? `${product.name} · Sản phẩm` : "Không tìm thấy sản phẩm" };
}

export default function AdminProductPage({ params }: PageProps<"/admin/products/[id]">) {
  return (
    <Suspense fallback={<p className="px-4 py-10 font-mono text-sm text-mute sm:px-6">Đang tải sản phẩm…</p>}>
      {params.then(({ id }) => (
        <ProductDetail id={id} />
      ))}
    </Suspense>
  );
}

async function ProductDetail({ id }: { id: string }) {
  const [product, options] = await Promise.all([productService.getProduct(id), productService.getFormOptions()]);
  if (!product) notFound();
  const set = options.sets.find((item) => item.id === product.setId);

  return (
    <>
      <div className="border-b border-rule px-4 py-5 sm:px-6">
        <p className="font-mono text-xs text-mute">
          Quản trị /{" "}
          <Link href={ROUTES.adminProducts} className="hover:underline">
            Sản phẩm
          </Link>
        </p>
        <h1 className="mt-1 text-2xl leading-tight font-bold break-words">{product.name}</h1>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
          <Badge tone={product.isActive ? "success" : "neutral"}>{product.isActive ? "Đang bán" : "Đang ẩn"}</Badge>
          <span className="font-mono text-xs text-mute">{cardSpecLine(product)}</span>
          {product.isActive && (
            <Link href={ROUTES.card(product.id)} className="text-sm underline underline-offset-2">
              Xem trên cửa hàng
            </Link>
          )}
        </p>
      </div>

      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="border-rule max-lg:order-2 max-lg:border-t lg:border-r">
          <ListingEditor product={product} />
          <ProductForm options={options} product={product} />
          {set && <SetEditor set={set} />}
          <InventoryHistory changes={product.inventory} />
        </div>
        <ProductSide product={product} />
      </div>
    </>
  );
}

function InventoryHistory({ changes }: { changes: InventoryChangeDto[] }) {
  return (
    <section aria-labelledby="inventory-title" className="border-t border-rule">
      <h2 id="inventory-title" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
        Lịch sử kho gần đây
      </h2>
      {changes.length === 0 ? (
        <p className="px-4 py-4 text-sm text-mute sm:px-6">Chưa có lần nhập, xuất nào.</p>
      ) : (
        <ul className="divide-y divide-rule border-b border-rule">
          {changes.map((change) => (
            <li key={change.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-4 py-2.5 text-sm sm:px-6">
              <span className="tabular font-mono text-xs text-mute">{formatDateTime(change.createdAt)}</span>
              <span className={cx("tabular w-12 text-right font-mono font-semibold", change.quantity < 0 && "text-sold")}>
                {change.quantity > 0 ? `+${change.quantity}` : `−${-change.quantity}`}
              </span>
              {change.condition && <span className="font-mono">{change.condition}</span>}
              <span>{INVENTORY_TYPE_LABELS[change.type]}</span>
              {change.note && <span className="text-mute">{change.note}</span>}
              {change.unitCostVnd !== null && <span className="text-mute">giá vốn {formatVnd(change.unitCostVnd)}</span>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
