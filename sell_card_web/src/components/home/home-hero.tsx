import Link from "next/link";

import { CardArt } from "@/components/card/card-art";
import { CATALOG_PARAMS } from "@/constants/catalog";
import { PRODUCT_TYPE_LABELS, type ProductType } from "@/constants/products";
import { ROUTES } from "@/constants/routes";
import { formatVnd } from "@/lib/format";
import type { CardDetailDto, FacetOptionDto } from "@/models/dto/card.dto";

// Trang chủ dùng Tech Grid mạnh nhất: tên các loại hàng bằng font pixel cỡ lớn (cũng là menu),
// bên phải là thẻ nổi bật trong khung ngắm, dưới có "tem chấm điểm" ghi thông số.

const WORDS: Array<{ type: ProductType; word: string; note: string }> = [
  { type: "single", word: "SINGLES", note: "Từng lá chụp thật, ghi rõ tình trạng" },
  { type: "sealed", word: "SEALED", note: "Booster box, ETB còn nguyên seal" },
  { type: "graded", word: "GRADED", note: "PSA, BGS, CGC có số chứng nhận" },
  { type: "accessory", word: "GEAR", note: "Sleeve, toploader, binder" },
];

export function HomeHero({ featured, typeCounts }: { featured: CardDetailDto | null; typeCounts: FacetOptionDto[] }) {
  return (
    <section aria-labelledby="hero-title" className="grid border-b border-rule lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <div className="flex flex-col lg:border-r lg:border-rule">
        <div className="relative border-b border-rule px-4 pt-10 pb-6 sm:px-6 lg:pt-14">
          <span aria-hidden="true" className="tick absolute top-3 left-3" />
          <h1 id="hero-title" className="max-w-[22ch] text-[1.75rem] leading-[1.2] font-bold text-balance sm:text-4xl">
            Thẻ bài sưu tầm, chụp thật từng lá.
          </h1>
          <p className="mt-3 max-w-[52ch] text-mute">
            Pokémon, One Piece, Yu-Gi-Oh! và Magic. Mỗi tình trạng thẻ có giá riêng, hàng được đóng gói chống cong trước
            khi giao.
          </p>
        </div>

        {/* Trên điện thoại: thẻ nổi bật lên trước danh mục */}
        {featured && (
          <div className="border-b border-rule lg:hidden">
            <FeaturedSlab card={featured} />
          </div>
        )}

        {/* Cỡ chữ tính theo bề rộng nav (cqi), chừa chỗ cho cột nhãn bên phải: ~13.5rem khi dòng mô tả ẩn, ~19rem khi hiện */}
        <nav aria-label="Loại sản phẩm" className="@container flex flex-1 flex-col">
          {WORDS.map(({ type, word, note }) => {
            const count = typeCounts.find((option) => option.value === type)?.count ?? 0;
            return (
              <Link
                key={type}
                href={`${ROUTES.cards}?${CATALOG_PARAMS.type}=${type}`}
                className="group grid flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 border-b border-rule px-4 py-3 transition-colors last:border-b-0 hover:bg-ink hover:text-ground focus-visible:-outline-offset-2 sm:px-6"
              >
                <span
                  aria-hidden="true"
                  className="font-pixel text-[clamp(1.75rem,calc((100cqi_-_13.5rem)/4.4),5.75rem)] sm:text-[clamp(2.5rem,calc((100cqi_-_19rem)/4.8),5.75rem)] leading-[0.95] tracking-[-0.02em]"
                >
                  {word}
                </span>
                <span className="flex max-w-[15rem] flex-col items-end text-right">
                  <span className="flex items-center gap-2 font-semibold">
                    <span aria-hidden="true" className="tick opacity-0 transition-opacity group-hover:opacity-100" />
                    {PRODUCT_TYPE_LABELS[type]}
                  </span>
                  <span className="hidden text-sm opacity-75 sm:block">{note}</span>
                  <span className="tabular font-mono text-xs opacity-75">{count} sản phẩm</span>
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      {featured && (
        <div className="hidden lg:block">
          <FeaturedSlab card={featured} />
        </div>
      )}
    </section>
  );
}

function FeaturedSlab({ card }: { card: CardDetailDto }) {
  const label = [card.grade && `${card.grade.company} ${card.grade.score}`, card.setCode, card.number, card.language]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex h-full flex-col">
      <div className="viewfinder grid flex-1 place-items-center px-6 py-10 lg:py-14">
        <Link href={ROUTES.card(card.id)} className="w-[min(17rem,64vw)] focus-visible:outline-offset-8">
          <CardArt card={card} priority sizes="(min-width: 1024px) 272px, 64vw" />
        </Link>
      </div>

      {/* Tem chấm điểm: điểm nhấn của trang */}
      <div className="flex items-center justify-between gap-3 bg-slab px-4 py-2.5 font-mono text-sm text-white sm:px-6">
        <span className="truncate">{label}</span>
        {card.grade && <span className="text-[#bdbdbd]">#{card.grade.certNumber}</span>}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <p className="font-mono text-xs text-mute">Thẻ nổi bật tuần này</p>
          <p className="truncate font-semibold">{card.name}</p>
          <p className="tabular text-2xl font-bold">{formatVnd(card.priceVnd)}</p>
        </div>
        <Link href={ROUTES.card(card.id)} className="btn-primary">
          Xem chi tiết thẻ
        </Link>
      </div>
    </div>
  );
}
