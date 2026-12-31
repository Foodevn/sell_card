import { Link } from "react-router";

import { ROUTES } from "@shared/constants/routes";
import { cardSpecLine } from "@shared/lib/card";
import { cx } from "@shared/lib/format";
import type { PriceMoverDto } from "@shared/models/dto/card.dto";
import { CardArt } from "@/components/card/card-art";
import { Badge } from "@/components/ui/badge";
import { GameDot } from "@/components/ui/game-dot";
import { useMessages } from "@/i18n/messages";

// Biến động giá 6 tháng, tính từ lịch sử giá: một cột tăng, một cột giảm, mỗi dòng có hạng, ảnh nhỏ, giá, %.
// Không dùng xanh / đỏ (đã dành cho còn hàng / hết hàng): hướng giá thể hiện bằng mũi tên và chữ.

function MoverRow({ mover, rank }: { mover: PriceMoverDto; rank: number }) {
  const t = useMessages();
  const { card, changePercent } = mover;
  const rising = changePercent > 0;

  return (
    <li className="border-b border-rule last:border-b-0">
      <Link
        to={ROUTES.card(card.id)}
        className="grid grid-cols-[1.75rem_2.5rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5 hover:bg-cell focus-visible:-outline-offset-2 sm:px-6"
      >
        <span aria-hidden="true" className="tabular font-pixel text-lg leading-none text-mute">
          {String(rank).padStart(2, "0")}
        </span>
        <span className="w-10">
          <CardArt card={card} sizes="40px" />
        </span>
        <span className="flex min-w-0 flex-col">
          <span translate="no" className="truncate font-semibold">
            {card.name}
          </span>
          <span className="flex min-w-0 items-center gap-1.5 font-mono text-xs text-mute">
            <GameDot game={card.game} />
            <span translate="no" className="truncate">
              {[cardSpecLine(card, t), card.grade && `${card.grade.company} ${card.grade.score}`].filter(Boolean).join(" · ")}
            </span>
          </span>
        </span>
        <span className="flex flex-col items-end gap-1">
          <span className="tabular font-bold whitespace-nowrap">{t.format.vnd(card.priceVnd)}</span>
          <Badge tone={rising ? "accent" : "neutral"}>
            <span aria-hidden="true">{rising ? "▲" : "▼"}</span>
            <span className="sr-only">{rising ? t.home.up : t.home.down}</span>
            {Math.abs(changePercent)}%
          </Badge>
        </span>
      </Link>
    </li>
  );
}

function MoverColumn({
  id,
  title,
  movers,
  className,
}: {
  id: string;
  title: string;
  movers: PriceMoverDto[];
  className?: string;
}) {
  const t = useMessages();
  return (
    <div className={cx("flex flex-col", className)}>
      <h3 id={id} className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
        {title}
      </h3>
      {movers.length === 0 ? (
        <p className="px-4 py-8 text-sm text-mute sm:px-6">{t.common.noProducts}</p>
      ) : (
        <ol aria-labelledby={id}>
          {movers.map((mover, index) => (
            <MoverRow key={mover.card.id} mover={mover} rank={index + 1} />
          ))}
        </ol>
      )}
    </div>
  );
}

export function PriceMovers({ rising, falling }: { rising: PriceMoverDto[]; falling: PriceMoverDto[] }) {
  const t = useMessages();
  const fromMonth = rising[0]?.fromMonth ?? falling[0]?.fromMonth;
  if (!fromMonth) return null;

  return (
    <section aria-labelledby="movers-title" className="border-b border-rule">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1 border-b border-rule px-4 pt-8 pb-4 sm:px-6">
        <h2 id="movers-title" className="font-pixel text-3xl leading-none sm:text-4xl">
          PRICE WATCH
        </h2>
        <p className="font-mono text-sm text-mute">{t.home.priceChangesSince(t.format.monthShort(fromMonth))}</p>
      </div>
      <div className="grid md:grid-cols-2">
        <MoverColumn
          id="movers-up"
          title={t.home.rising}
          movers={rising}
          className="border-rule max-md:border-b md:border-r"
        />
        <MoverColumn id="movers-down" title={t.home.falling} movers={falling} />
      </div>
    </section>
  );
}
