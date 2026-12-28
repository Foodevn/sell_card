import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CardList } from "@/components/card/card-list";
import { CardViewer } from "@/components/card/card-viewer";
import { ListingPicker } from "@/components/card/listing-picker";
import { PriceHistoryChart } from "@/components/card/price-history-chart";
import { SpecSheet } from "@/components/card/spec-sheet";
import { GameDot } from "@/components/ui/game-dot";
import { BoxIcon, CameraIcon, ReturnIcon } from "@/components/ui/icons";
import { CATALOG_PARAMS } from "@/constants/catalog";
import { GAME_LABELS } from "@/constants/games";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";
import { cardSpecLine } from "@/lib/card";
import { formatVnd } from "@/lib/format";
import { setKeyOf } from "@/models/dto/card.dto";
import { cardService } from "@/services/card.service";

// Trang chi tiết: Tech Grid mức vừa. Ảnh lớn trong khung ngắm + holo khi rê chuột,
// bảng thông số kiểu phiếu kỹ thuật, biểu đồ lịch sử giá, các phiên bản khác của cùng lá, thẻ cùng set.
// params là dữ liệu lúc request (chưa có generateStaticParams): đọc bên trong <Suspense>.

/** Số thẻ cùng set hiện dưới trang (một hàng trên máy tính). */
const SAME_SET_LIMIT = 4;

export async function generateMetadata({ params }: PageProps<"/cards/[id]">) {
  const { id } = await params;
  const card = await cardService.getCard(id);
  if (!card) return { title: "Không tìm thấy sản phẩm" };
  return {
    title: `${card.name} ${cardSpecLine(card)}`,
    description: `${card.name} (${card.setName}). Giá từ ${formatVnd(card.priceVnd)}.`,
  };
}

export default function CardDetailPage({ params }: PageProps<"/cards/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      {params.then(({ id }) => (
        <CardDetail id={id} />
      ))}
    </Suspense>
  );
}

async function CardDetail({ id }: { id: string }) {
  const card = await cardService.getCard(id);
  if (!card) notFound();

  const [versions, sameSet] = await Promise.all([
    cardService.listOtherVersions(card),
    cardService.listSameSet(card, SAME_SET_LIMIT),
  ]);
  const setHref = `${ROUTES.cards}?${CATALOG_PARAMS.set}=${encodeURIComponent(setKeyOf(card))}`;
  const gameLabel = card.game ? GAME_LABELS[card.game] : "Phụ kiện";
  const gameHref = card.game
    ? `${ROUTES.cards}?${CATALOG_PARAMS.game}=${card.game}`
    : `${ROUTES.cards}?${CATALOG_PARAMS.type}=accessory`;
  const highValue = card.priceVnd >= SITE.insuranceThresholdVnd;

  return (
    <>
      <nav aria-label="Đường dẫn" className="border-b border-rule px-4 py-3 font-mono text-xs text-mute sm:px-6">
        <ol className="flex flex-wrap items-center gap-x-1.5">
          <li>
            <Link href={ROUTES.home} className="hover:underline">
              Trang chủ
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={gameHref} className="hover:underline">
              {gameLabel}
            </Link>
          </li>
          {card.productType !== "accessory" && (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={setHref} className="hover:underline">
                  {card.setCode}
                </Link>
              </li>
            </>
          )}
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">
            {card.name}
          </li>
        </ol>
      </nav>

      <div className="grid border-b border-rule lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <div className="border-b border-rule lg:border-r lg:border-b-0">
          <CardViewer card={card} />
        </div>

        <div className="flex flex-col">
          <div className="border-b border-rule px-4 py-5 sm:px-6">
            <p className="flex items-center gap-2 font-mono text-xs text-mute">
              <GameDot game={card.game} />
              {gameLabel} · {card.setName}
            </p>
            <h1 translate="no" className="mt-2 text-3xl leading-tight font-bold text-balance">
              {card.name}
            </h1>
            {/* Nhãn thông số kiểu tem của hãng chấm điểm */}
            <p translate="no" className="mt-3 inline-flex flex-wrap items-center gap-x-2 bg-slab px-2.5 py-1 font-mono text-sm text-white">
              <span>{cardSpecLine(card)}</span>
              {card.grade && (
                <span className="text-accent">
                  {card.grade.company} {card.grade.score}
                </span>
              )}
              {card.firstEdition && <span>1st Ed.</span>}
            </p>
          </div>

          <ListingPicker card={card} />

          <ul className="mt-auto grid border-t border-rule text-sm sm:grid-cols-3">
            <li className="flex items-center gap-2 border-rule px-4 py-3 max-sm:border-b sm:border-r sm:px-5">
              <CameraIcon className="flex-none" /> Ảnh chụp thật khi giao
            </li>
            <li className="flex items-center gap-2 border-rule px-4 py-3 max-sm:border-b sm:border-r sm:px-5">
              <BoxIcon className="flex-none" /> {highValue ? "Hộp cứng + bảo hiểm" : "Sleeve + toploader"}
            </li>
            <li className="flex items-center gap-2 px-4 py-3 sm:px-5">
              <ReturnIcon className="flex-none" /> Đổi trả 7 ngày
            </li>
          </ul>
        </div>
      </div>

      <div className="grid border-b border-rule lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <section aria-labelledby="price-title" className="border-b border-rule lg:border-r lg:border-b-0">
          <h2 id="price-title" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
            Lịch sử giá 6 tháng
          </h2>
          <PriceHistoryChart points={card.priceHistory} />
        </section>
        <section aria-labelledby="spec-title">
          <h2 id="spec-title" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
            Thông số
          </h2>
          <SpecSheet card={card} />
        </section>
      </div>

      {versions.length > 0 && (
        <section aria-labelledby="versions-title">
          <h2 id="versions-title" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
            Phiên bản khác của {card.name}
          </h2>
          <CardList cards={versions} variant="showcase" />
        </section>
      )}

      {sameSet.length > 0 && (
        <section aria-labelledby="same-set-title">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-rule px-4 py-3 sm:px-6">
            <h2 id="same-set-title" className="font-semibold">
              {card.productType === "sealed" ? "Thẻ lẻ trong set" : "Cùng set"} {card.setName}
            </h2>
            <Link href={setHref} className="font-mono text-sm underline underline-offset-4">
              Xem cả set {card.setCode}
            </Link>
          </div>
          <CardList cards={sameSet} variant="showcase" />
        </section>
      )}
    </>
  );
}

function DetailSkeleton() {
  return (
    <div aria-busy="true" className="grid border-b border-rule lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
      <div className="viewfinder grid min-h-[32rem] place-items-center border-rule lg:border-r">
        <div className="aspect-[5/7] w-[min(19rem,72vw)] animate-pulse bg-cell" />
      </div>
      <div className="p-6">
        <p className="font-mono text-sm text-mute">Đang tải thông tin thẻ…</p>
      </div>
    </div>
  );
}
