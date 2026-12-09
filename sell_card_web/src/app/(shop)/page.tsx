import { Suspense } from "react";

import { CardList } from "@/components/card/card-list";
import { CardSearch } from "@/components/card/card-search";
import { cardService } from "@/services/card.service";

export default function HomePage() {
  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold">Thẻ nổi bật</h1>
        <Suspense fallback={<p className="text-sm text-zinc-500">Đang tải...</p>}>
          <FeaturedCards />
        </Suspense>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">Tìm thẻ</h2>
        <CardSearch />
      </section>
    </div>
  );
}

// Server Component: lấy dữ liệu qua service rồi truyền xuống component hiển thị.
// Bọc trong <Suspense> để khi repository đọc database thật, phần này được stream lúc request
// (yêu cầu của cacheComponents trong next.config.ts).
async function FeaturedCards() {
  const cards = await cardService.listCards({ limit: 8 });
  return <CardList cards={cards} />;
}
