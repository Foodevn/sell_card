import { Link, type LoaderFunctionArgs, useLoaderData } from "react-router";

import { API_ROUTES, ROUTES } from "@shared/constants/routes";
import { inventoryNote } from "@shared/lib/auto-notes";
import { cardSpecLine } from "@shared/lib/card";
import { cx } from "@shared/lib/format";
import type { AdminProductDetailDto, InventoryChangeDto, ProductFormOptionsDto } from "@shared/models/dto/product.dto";
import { ListingEditor } from "@/components/admin/listing-editor";
import { ProductForm } from "@/components/admin/product-form";
import { ProductSide } from "@/components/admin/product-side";
import { SetEditor } from "@/components/admin/set-editor";
import { Badge } from "@/components/ui/badge";
import { useTitle } from "@/hooks/use-title";
import { useAdminMessages } from "@/i18n/messages";
import { load } from "@/lib/api";

// Chi tiết sản phẩm: giá và tồn kho từng tình trạng, thông tin, lịch sử kho, ảnh, ẩn / mở bán.

export async function loader({ request, params }: LoaderFunctionArgs) {
  const [product, options] = await Promise.all([
    load<AdminProductDetailDto>(request, API_ROUTES.adminProduct(params.id ?? "")),
    load<ProductFormOptionsDto>(request, API_ROUTES.adminProductOptions),
  ]);
  return { product, options };
}

export function Component() {
  const t = useAdminMessages();
  const { product, options } = useLoaderData<typeof loader>();
  useTitle(t.admin.product.title(product.name));
  const set = options.sets.find((item) => item.id === product.setId);

  return (
    <>
      <div className="border-b border-rule px-4 py-5 sm:px-6">
        <p className="font-mono text-xs text-mute">
          {t.admin.admin} /{" "}
          <Link to={ROUTES.adminProducts} className="hover:underline">
            {t.admin.products.title}
          </Link>
        </p>
        <h1 className="mt-1 text-2xl leading-tight font-bold break-words">{product.name}</h1>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
          <Badge tone={product.isActive ? "success" : "neutral"}>{t.admin.products.states[product.isActive ? "active" : "hidden"]}</Badge>
          <span className="font-mono text-xs text-mute">{cardSpecLine(product, t)}</span>
          {product.isActive && (
            <Link to={ROUTES.card(product.id)} className="text-sm underline underline-offset-2">
              {t.admin.product.viewInShop}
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
  const t = useAdminMessages();
  const text = t.admin.product;
  return (
    <section aria-labelledby="inventory-title" className="border-t border-rule">
      <h2 id="inventory-title" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
        {text.stockHistory}
      </h2>
      {changes.length === 0 ? (
        <p className="px-4 py-4 text-sm text-mute sm:px-6">{text.noStockHistory}</p>
      ) : (
        <ul className="divide-y divide-rule border-b border-rule">
          {changes.map((change) => (
            <li key={change.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-4 py-2.5 text-sm sm:px-6">
              <span className="tabular font-mono text-xs text-mute">{t.format.dateTime(change.createdAt)}</span>
              <span className={cx("tabular w-12 text-right font-mono font-semibold", change.quantity < 0 && "text-sold")}>
                {change.quantity > 0 ? `+${change.quantity}` : `−${-change.quantity}`}
              </span>
              {change.condition && <span className="font-mono">{change.condition}</span>}
              <span>{text.inventoryTypes[change.type]}</span>
              {change.note && <span className="text-mute">{inventoryNote(change.note, t)}</span>}
              {change.unitCostVnd !== null && <span className="text-mute">{text.costOf(t.format.vnd(change.unitCostVnd))}</span>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
