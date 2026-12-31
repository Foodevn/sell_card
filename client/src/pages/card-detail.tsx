import { Link, type LoaderFunctionArgs, useLoaderData } from "react-router";

import { CATALOG_PARAMS } from "@shared/constants/catalog";
import { GAME_LABELS } from "@shared/constants/games";
import { API_ROUTES, ROUTES } from "@shared/constants/routes";
import { SITE } from "@shared/constants/site";
import { cardSpecLine, shownSetName } from "@shared/lib/card";
import { setKeyOf, type CardPageDataDto } from "@shared/models/dto/card.dto";
import { CardList } from "@/components/card/card-list";
import { CardViewer } from "@/components/card/card-viewer";
import { ListingPicker } from "@/components/card/listing-picker";
import { PriceHistoryChart } from "@/components/card/price-history-chart";
import { SpecSheet } from "@/components/card/spec-sheet";
import { GameDot } from "@/components/ui/game-dot";
import { BoxIcon, CameraIcon, ReturnIcon } from "@/components/ui/icons";
import { useTitle } from "@/hooks/use-title";
import { useMessages } from "@/i18n/messages";
import { load } from "@/lib/api";

// Trang chi tiết: Tech Grid mức vừa. Ảnh lớn trong khung ngắm + holo khi rê chuột,
// bảng thông số kiểu phiếu kỹ thuật, biểu đồ lịch sử giá, các phiên bản khác của cùng lá, thẻ cùng set.

export const loader = ({ request, params }: LoaderFunctionArgs) => load<CardPageDataDto>(request, API_ROUTES.card(params.id ?? ""));

export function Component() {
  const t = useMessages();
  const { card, versions, sameSet } = useLoaderData<typeof loader>();
  useTitle(`${card.name} ${cardSpecLine(card, t)}`);

  const setHref = `${ROUTES.cards}?${CATALOG_PARAMS.set}=${encodeURIComponent(setKeyOf(card))}`;
  const gameLabel = card.game ? GAME_LABELS[card.game] : t.productTypes.accessory;
  const gameHref = card.game
    ? `${ROUTES.cards}?${CATALOG_PARAMS.game}=${card.game}`
    : `${ROUTES.cards}?${CATALOG_PARAMS.type}=accessory`;
  const highValue = card.priceVnd >= SITE.insuranceThresholdVnd;

  return (
    <>
      <nav aria-label={t.common.breadcrumb} className="border-b border-rule px-4 py-3 font-mono text-xs text-mute sm:px-6">
        <ol className="flex flex-wrap items-center gap-x-1.5">
          <li>
            <Link to={ROUTES.home} className="hover:underline">
              {t.common.home}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to={gameHref} className="hover:underline">
              {gameLabel}
            </Link>
          </li>
          {card.productType !== "accessory" && (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link to={setHref} className="hover:underline">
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
          <CardViewer key={card.id} card={card} />
        </div>

        <div className="flex flex-col">
          <div className="border-b border-rule px-4 py-5 sm:px-6">
            <p className="flex items-center gap-2 font-mono text-xs text-mute">
              <GameDot game={card.game} />
              {gameLabel} · {shownSetName(card, t)}
            </p>
            <h1 translate="no" className="mt-2 text-3xl leading-tight font-bold text-balance">
              {card.name}
            </h1>
            {/* Nhãn thông số kiểu tem của hãng chấm điểm */}
            <p translate="no" className="mt-3 inline-flex flex-wrap items-center gap-x-2 bg-slab px-2.5 py-1 font-mono text-sm text-white">
              <span>{cardSpecLine(card, t)}</span>
              {card.grade && (
                <span className="text-accent">
                  {card.grade.company} {card.grade.score}
                </span>
              )}
              {card.firstEdition && <span>1st Ed.</span>}
            </p>
          </div>

          <ListingPicker key={card.id} card={card} />

          <ul className="mt-auto grid border-t border-rule text-sm sm:grid-cols-3">
            <li className="flex items-center gap-2 border-rule px-4 py-3 max-sm:border-b sm:border-r sm:px-5">
              <CameraIcon className="flex-none" /> {t.card.realPhotos}
            </li>
            <li className="flex items-center gap-2 border-rule px-4 py-3 max-sm:border-b sm:border-r sm:px-5">
              <BoxIcon className="flex-none" /> {highValue ? t.card.rigidBox : t.card.sleeve}
            </li>
            <li className="flex items-center gap-2 px-4 py-3 sm:px-5">
              <ReturnIcon className="flex-none" /> {t.card.returns}
            </li>
          </ul>
        </div>
      </div>

      <div className="grid border-b border-rule lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <section aria-labelledby="price-title" className="border-b border-rule lg:border-r lg:border-b-0">
          <h2 id="price-title" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
            {t.card.priceHistory}
          </h2>
          <PriceHistoryChart key={card.id} points={card.priceHistory} />
        </section>
        <section aria-labelledby="spec-title">
          <h2 id="spec-title" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
            {t.card.specs}
          </h2>
          <SpecSheet card={card} />
        </section>
      </div>

      {versions.length > 0 && (
        <section aria-labelledby="versions-title">
          <h2 id="versions-title" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
            {t.card.otherVersions(card.name)}
          </h2>
          <CardList cards={versions} variant="showcase" />
        </section>
      )}

      {sameSet.length > 0 && (
        <section aria-labelledby="same-set-title">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-rule px-4 py-3 sm:px-6">
            <h2 id="same-set-title" className="font-semibold">
              {card.productType === "sealed" ? t.card.singlesInSet(card.setName) : t.card.sameSet(card.setName)}
            </h2>
            <Link to={setHref} className="font-mono text-sm underline underline-offset-4">
              {t.card.viewSet(card.setCode)}
            </Link>
          </div>
          <CardList cards={sameSet} variant="showcase" />
        </section>
      )}
    </>
  );
}
