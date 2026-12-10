import Link from "next/link";

import { ROUTES } from "@/constants/routes";

export default function ShopNotFound() {
  return (
    <div className="viewfinder flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <p className="font-pixel text-6xl leading-none">404</p>
      <h1 className="text-xl font-bold">Không tìm thấy trang hoặc sản phẩm này.</h1>
      <p className="max-w-md text-mute">Sản phẩm có thể đã bán hết và được gỡ. Thử tìm theo tên thẻ hoặc xem danh mục.</p>
      <Link href={ROUTES.cards} className="btn-primary mt-2">
        Xem tất cả sản phẩm
      </Link>
    </div>
  );
}
