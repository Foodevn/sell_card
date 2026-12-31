import { Link, type LoaderFunctionArgs, useLoaderData } from "react-router";

import { CATALOG_PARAMS } from "@shared/constants/catalog";
import { GAME_CODES, GAME_SHORT_LABELS } from "@shared/constants/games";
import { GRADING_COMPANIES } from "@shared/constants/products";
import { API_ROUTES, ROUTES } from "@shared/constants/routes";
import { HOME_BUDGET_MAX_VND, type HomeDto } from "@shared/models/dto/card.dto";
import { CardArt } from "@/components/card/card-art";
import { CardList } from "@/components/card/card-list";
import { HomeHero } from "@/components/home/home-hero";
import { PreorderCountdown } from "@/components/home/preorder-countdown";
import { PriceMovers } from "@/components/home/price-movers";
import { GameDot } from "@/components/ui/game-dot";
import { BoxIcon, CameraIcon, ReturnIcon, ShieldIcon } from "@/components/ui/icons";
import { useTitle } from "@/hooks/use-title";
import { useMessages } from "@/i18n/messages";
import { load } from "@/lib/api";

/** Thẻ từ giá này trở lên được chụp đúng lá khách nhận. */
const REAL_PHOTO_FROM_VND = 500_000;

export const loader = ({ request }: LoaderFunctionArgs) => load<HomeDto>(request, API_ROUTES.home);

export function Component() {
  const t = useMessages();
  const { featured, facets, nextPreorder, newestGraded, budgetCount, newArrivals, movers } = useLoaderData<typeof loader>();
  useTitle(null, t.meta.siteTitle);

  return (
    <>
      <HomeHero featured={featured} typeCounts={facets.types} />
      <GameStrip games={facets.games} />
      <DropBento
        preorder={nextPreorder}
        gradedCount={facets.types.find((option) => option.value === "graded")?.count ?? 0}
        newestGraded={newestGraded}
        budgetCount={budgetCount}
      />

      <section aria-labelledby="new-title">
        <div className="flex items-end justify-between gap-4 border-b border-rule px-4 pt-8 pb-4 sm:px-6">
          <h2 id="new-title" className="font-pixel text-3xl leading-none sm:text-4xl">
            NEW IN
          </h2>
          <Link to={`${ROUTES.cards}?${CATALOG_PARAMS.sort}=newest`} className="font-mono text-sm underline underline-offset-4">
            {t.home.viewNew}
          </Link>
        </div>
        <CardList cards={newArrivals} variant="showcase" />
      </section>

      <PriceMovers rising={movers.rising} falling={movers.falling} />
      <TrustBand />
    </>
  );
}

/** Dải các game: chấm màu nhận diện + tên + số sản phẩm. */
function GameStrip({ games }: { games: HomeDto["facets"]["games"] }) {
  const t = useMessages();
  const total = games.reduce((sum, game) => sum + game.count, 0);

  return (
    <nav aria-label={t.home.chooseGame} className="border-b border-rule">
      <ul className="grid grid-cols-2 md:grid-cols-5">
        <li className="col-span-2 border-b border-rule md:col-span-1 md:border-r md:border-b-0">
          <Link to={ROUTES.cards} className="flex min-h-[4.5rem] items-center justify-between gap-3 px-4 hover:bg-cell sm:px-6">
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
              to={`${ROUTES.cards}?${CATALOG_PARAMS.game}=${game}`}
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
function DropBento({
  preorder,
  gradedCount,
  newestGraded,
  budgetCount,
}: {
  preorder: HomeDto["nextPreorder"];
  gradedCount: number;
  newestGraded: HomeDto["newestGraded"];
  budgetCount: number;
}) {
  const t = useMessages();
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
              <Link to={ROUTES.card(preorder.id)} className="btn-primary">
                {t.common.preorder}
              </Link>
            </div>
          </div>
          <Link to={ROUTES.card(preorder.id)} aria-hidden="true" tabIndex={-1} className="hidden self-center sm:block">
            <CardArt card={preorder} sizes="144px" />
          </Link>
        </div>
      )}

      <Link
        to={`${ROUTES.cards}?${CATALOG_PARAMS.type}=graded`}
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
        to={`${ROUTES.cards}?${CATALOG_PARAMS.type}=single&${CATALOG_PARAMS.maxPrice}=${HOME_BUDGET_MAX_VND}&${CATALOG_PARAMS.sort}=price-asc`}
        className="flex min-h-48 flex-col justify-between gap-6 p-5 hover:bg-cell sm:p-6"
      >
        <p className="font-mono text-xs text-mute">{t.home.budgetCount(budgetCount)}</p>
        <div>
          <h2 className="text-xl leading-tight font-bold">{t.home.budgetTitle(t.format.vnd(HOME_BUDGET_MAX_VND))}</h2>
          <p className="mt-2 text-sm text-mute">{t.home.budgetText}</p>
        </div>
      </Link>
    </section>
  );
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
