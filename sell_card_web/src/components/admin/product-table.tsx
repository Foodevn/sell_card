import Link from "next/link";

import { CardArt } from "@/components/card/card-art";
import { Badge } from "@/components/ui/badge";
import { LOW_STOCK_THRESHOLD } from "@/constants/admin-products";
import { PRODUCT_TYPE_LABELS } from "@/constants/products";
import { ROUTES } from "@/constants/routes";
import { cardSpecLine } from "@/lib/card";
import { cx, formatVnd } from "@/lib/format";
import type { AdminProductDto } from "@/models/dto/product.dto";

// Bảng sản phẩm: mỗi tình trạng một dòng nhỏ (giá, còn bán được, đang giữ). Điện thoại cuộn ngang trong khung.

const th = "px-4 py-3 text-left font-normal whitespace-nowrap first:sm:pl-6 last:sm:pr-6";
const td = "px-4 py-3 align-top first:sm:pl-6 last:sm:pr-6";

export function ProductTable({ products }: { products: AdminProductDto[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[48rem] border-collapse text-sm">
        <caption className="sr-only">Danh sách sản phẩm</caption>
        <thead>
          <tr className="border-b border-rule font-mono text-xs text-mute">
            <th scope="col" className={th}>
              Sản phẩm
            </th>
            <th scope="col" className={th}>
              Loại
            </th>
            <th scope="col" className={th}>
              Giá và tồn kho
            </th>
            <th scope="col" className={th}>
              Trạng thái
            </th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} className="border-b border-rule hover:bg-cell">
              <td className={td}>
                <div className="flex items-start gap-3">
                  <div className="w-10 flex-none" aria-hidden="true">
                    <CardArt card={product} sizes="40px" />
                  </div>
                  <div className="min-w-0">
                    <Link href={ROUTES.adminProduct(product.id)} className="font-semibold underline-offset-2 hover:underline">
                      {product.name}
                    </Link>
                    <p className="font-mono text-xs text-mute">
                      {cardSpecLine(product)}
                      {product.grade && ` · ${product.grade.company} ${product.grade.score}`}
                    </p>
                  </div>
                </div>
              </td>
              <td className={`${td} whitespace-nowrap`}>
                {product.productType === "single" || product.productType === "graded"
                  ? PRODUCT_TYPE_LABELS[product.productType]
                  : product.typeName}
              </td>
              <td className={td}>
                <ul className="tabular grid gap-1 font-mono text-xs">
                  {product.listings.map((listing) => (
                    <li key={listing.id} className={cx("flex gap-3 whitespace-nowrap", !listing.isActive && "text-mute line-through")}>
                      {listing.condition && <span className="w-8 font-semibold">{listing.condition}</span>}
                      <span className="w-28 text-right">{formatVnd(listing.priceVnd)}</span>
                      <span className={cx(listing.available <= 0 && "text-sold", listing.available <= LOW_STOCK_THRESHOLD && "font-semibold")}>
                        {listing.available <= 0 ? "Hết hàng" : `Còn ${listing.available}`}
                      </span>
                      {listing.reserved > 0 && <span className="text-mute">giữ {listing.reserved}</span>}
                    </li>
                  ))}
                </ul>
              </td>
              <td className={td}>
                <Badge tone={product.isActive ? "success" : "neutral"}>{product.isActive ? "Đang bán" : "Đang ẩn"}</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
