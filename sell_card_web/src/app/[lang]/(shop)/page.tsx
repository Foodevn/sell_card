import Link from "next/link";
import { Suspense } from "react";

import { useMessages } from "#i18n";
import { CardArt } from "@/components/card/card-art";
import { CardList } from "@/components/card/card-list";
import { HomeHero } from "@/components/home/home-hero";
import { PreorderCountdown } from "@/components/home/preorder-countdown";
import { PriceMovers } from "@/components/home/price-movers";
import { GameDot } from "@/components/ui/game-dot";
import { BoxIcon, CameraIcon, ReturnIcon, ShieldIcon } from "@/components/ui/icons";
import { CATALOG_PARAMS } from "@/constants/catalog";
import { GAME_CODES, GAME_SHORT_LABELS } from "@/constants/games";
import { GRADING_COMPANIES } from "@/constants/products";
import { ROUTES } from "@/constants/routes";
import { getMessages } from "@/i18n/server";
import { listCardsQuery } from "@/models/dto/card.dto";
import { cardService } from "@/services/card.service";

/** Ngưỡng "thẻ giá mềm cho người chơi" ở ô bento. */
const BUDGET_MAX_VND = 100_000;
/** Thẻ từ giá này trở lên được chụp đúng lá khách nhận. */
const REAL_PHOTO_FROM_VND = 500_000;

// Trang chủ. Dữ liệu lấy qua service trong các Server Component con, mỗi phần bọc <Suspense>
// để khi repository đọc database thật thì phần đó được stream lúc request (cacheComponents).
export default function HomePage() {
  const t = useMessages();
  return (
    <>
      <Suspense fallback={<div className="h-[38rem] border-b border-rule" />}>
        <Hero />
      </Suspense>

      <Suspense fallback={<div className="h-[4.5rem] border-b border-rule" />}>
        <GameStrip />
      </Suspense>

      <Suspense fallback={<div className="h-64 border-b border-rule" />}>
        <DropBento />
      </Suspense>

      <section aria-labelledby="new-title">
        <div className="flex items-end justify-between gap-4 border-b border-rule px-4 pt-8 pb-4 sm:px-6">
          <h2 id="new-title" className="font-pixel text-3xl leading-none sm:text-4xl">
            NEW IN
          </h2>
          <Link href={`${ROUTES.cards}?${CATALOG_PARAMS.sort}=newest`} className="font-mono text-sm underline underline-offset-4">
            {t.home.viewNew}
          </Link>
        </div>
        <Suspense fallback={<div className="h-96" />}>
          <NewArrivals />
        </Suspense>
      </section>

      <Suspense fallback={<div className="h-[28rem] border-b border-rule" />}>
        <PriceWatch />
      </Suspense>

      <TrustBand />
    </>
  );
}

async function Hero() {
  const [featured, facets] = await Promise.all([cardService.getFeatured(), cardService.getFacets()]);
  return <HomeHero featured={featured} typeCounts={facets.types} />;
}

/** Dải các game: chấm màu nhận diện + tên + số sản phẩm. */
async function GameStrip() {
  const [t, { games }] = await Promise.all([getMessages(), cardService.getFacets()]);
  const total = games.reduce((sum, game) => sum + game.count, 0);

  return (
    <nav aria-label={t.home.chooseGame} className="border-b border-rule">
      <ul className="grid grid-cols-2 md:grid-cols-5">
        <li className="col-span-2 border-b border-rule md:col-span-1 md:border-r md:border-b-0">
          <Link href={ROUTES.cards} className="flex min-h-[4.5rem] items-center justify-between gap-3 px-4 hover:bg-cell sm:px-6">
            <span className="font-semibold">{t.home.allGames}</span>
            <span className="tabular font-mono text-xs text-mute">{total}</span>
          </Link>
        </li>
        {GAME_CODES.map((game, index) => (
          <li
            key={game}
            className={`border-rule max-md:border-b ${index % 2 === 0 ? "max-md:border-r" : ""} ${index < GAME_CODES.length - 1 ? "md:border-r" : ""} max-md:[&:nth-last-child(-n+2)]:border-b-0`}
          >
            <Link
              href={`${ROUTES.cards}?${CATALOG_PARAMS.game}=${game}`}
              className="flex min-h-[4.5rem] items-center justify-between gap-3 px-4 hover:bg-cell sm:px-6"
            >
              <span className="flex items-center gap-2.5 font-semibold">
                <GameDot game={game} className="size-2.5" />
                {GAME_SHORT_LABELS[game]}
              </span>
              <span className="tabular font-mono text-xs text-mute">
                {games.find((option) => option.value === game)?.count ?? 0}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Lưới bento: pre-order (ô tối), thẻ grade mới về, thẻ giá mềm cho người chơi. */
async function DropBento() {
  const [t, preorder, facets, newestGraded, budget] = await Promise.all([
    getMessages(),
    cardService.getNextPreorder(),
    cardService.getFacets(),
    cardService.listNewArrivals(3, ["graded"]),
    cardService.listCards(listCardsQuery({ types: ["single"], maxPriceVnd: BUDGET_MAX_VND, limit: 1 })),
  ]);
  const gradedCount = facets.types.find((option) => option.value === "graded")?.count ?? 0;

  return (
    <section aria-label={t.home.highlights} className="grid border-b border-rule md:grid-cols-2 lg:grid-cols-4">
      {preorder && preorder.preorderReleaseDate && (
        <div className="grid gap-6 bg-slab p-5 text-white sm:grid-cols-[minmax(0,1fr)_9rem] sm:p-6 md:col-span-2 [&_:focus-visible]:outline-white">
          <div className="flex flex-col justify-between gap-5">
            <div>
              <p className="flex items-center gap-2 font-mono text-xs text-[#bdbdbd]">
                <span aria-hidden="true" className="tick" />
                {t.home.preorderOpen(t.format.date(preorder.preorderReleaseDate))}
              </p>
              <h2 className="mt-3 text-2xl leading-tight font-bold">{preorder.name}</h2>
              <p className="tabular mt-1 font-mono text-xl text-accent">{t.format.vnd(preorder.priceVnd)}</p>
            </div>
            <PreorderCountdown releaseDate={preorder.preorderReleaseDate} />
            <div>
              <Link href={ROUTES.card(preorder.id)} className="btn-primary">
                {t.common.preorder}
              </Link>
            </div>
          </div>
          <Link href={ROUTES.card(preorder.id)} aria-hidden="true" tabIndex={-1} className="hidden self-center sm:block">
            <CardArt card={preorder} sizes="144px" />
          </Link>
        </div>
      )}

      <Link
        href={`${ROUTES.cards}?${CATALOG_PARAMS.type}=graded`}
        className="flex min-h-48 flex-col justify-between gap-6 border-rule p-5 hover:bg-cell max-md:border-b sm:p-6 md:border-r"
      >
        <p className="font-mono text-xs text-mute">{t.home.gradedCount(gradedCount)}</p>
        {newestGraded.length > 0 && (
          <div aria-hidden="true" className="flex gap-2">
            {newestGraded.map((card) => (
              <span key={card.id} className="w-14">
                <CardArt card={card} sizes="56px" />
              </span>
            ))}
          </div>
        )}
        <div>
          <h2 className="text-xl leading-tight font-bold">{t.home.gradedTitle}</h2>
          <p className="mt-2 text-sm text-mute">{t.home.gradedText(GRADING_COMPANIES.join(", "))}</p>
        </div>
      </Link>

      <Link
        href={`${ROUTES.cards}?${CATALOG_PARAMS.type}=single&${CATALOG_PARAMS.maxPrice}=${BUDGET_MAX_VND}&${CATALOG_PARAMS.sort}=price-asc`}
        className="flex min-h-48 flex-col justify-between gap-6 p-5 hover:bg-cell sm:p-6"
      >
        <p className="font-mono text-xs text-mute">{t.home.budgetCount(budget.total)}</p>
        <div>
          <h2 className="text-xl leading-tight font-bold">{t.home.budgetTitle(t.format.vnd(BUDGET_MAX_VND))}</h2>
          <p className="mt-2 text-sm text-mute">{t.home.budgetText}</p>
        </div>
      </Link>
    </section>
  );
}

async function NewArrivals() {
  const cards = await cardService.listNewArrivals(8);
  return <CardList cards={cards} variant="showcase" />;
}

async function PriceWatch() {
  const { rising, falling } = await cardService.listPriceMovers(5);
  return <PriceMovers rising={rising} falling={falling} />;
}

function TrustBand() {
  const { home, format } = useMessages();
  const items = [
    { icon: CameraIcon, title: home.realPhotos, text: home.realPhotosText(format.vnd(REAL_PHOTO_FROM_VND)) },
    { icon: ShieldIcon, title: home.authentic, text: home.authenticText },
    { icon: BoxIcon, title: home.packaging, text: home.packagingText },
    { icon: ReturnIcon, title: home.returns, text: home.returnsText },
  ];

  return (
    <section aria-label={home.promises}>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ icon: Icon, title, text }, index) => (
          <li
            key={title}
            className={`flex gap-3 border-rule px-4 py-6 max-lg:border-b sm:px-6 ${index % 2 === 0 ? "sm:border-r" : ""} ${index < 3 ? "lg:border-r" : "lg:border-r-0"}`}
          >
            <Icon className="mt-0.5 flex-none" />
            <div>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-mute">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
