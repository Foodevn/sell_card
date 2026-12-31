import { Link } from "react-router";

import { ROUTES } from "@shared/constants/routes";
import { cardSpecLine } from "@shared/lib/card";
import type { CardSummaryDto } from "@shared/models/dto/card.dto";
import { CardArt } from "@/components/card/card-art";
import { Badge } from "@/components/ui/badge";
import { ConditionMeter } from "@/components/ui/condition-meter";
import { GameDot } from "@/components/ui/game-dot";
import { useMessages } from "@/i18n/messages";

interface CardItemProps {
  card: CardSummaryDto;
  /** Thẻ đầu trang (ảnh tải sớm). */
  priority?: boolean;
}

function ConditionSlot({ card }: { card: CardSummaryDto }) {
  const t = useMessages();
  if (card.grade) {
    return (
      <Badge tone="slab" className="self-start">
        {card.grade.company} {card.grade.score}
      </Badge>
    );
  }
  if (card.productType === "sealed") return <span className="font-mono text-xs text-mute">{t.card.sealed}</span>;
  if (!card.condition) return null;

  const others = card.conditionsInStock - 1;
  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <ConditionMeter condition={card.condition} />
      {others > 0 && <span className="text-xs text-mute">{t.card.moreConditions(others)}</span>}
    </span>
  );
}

// Ô sản phẩm trong lưới: chỉ tên, set, tình trạng, giá (docs/spec.md, "Lưới sản phẩm").
export function CardItem({ card, priority }: CardItemProps) {
  const t = useMessages();
  const preorder = card.preorderReleaseDate;

  return (
    <Link
      to={ROUTES.card(card.id)}
      className="group flex h-full flex-col gap-3 p-3 transition-colors hover:bg-cell focus-visible:-outline-offset-2 sm:p-4"
    >
      <div className="relative">
        <CardArt card={card} priority={priority} className={card.inStock ? undefined : "opacity-55 grayscale-[0.6]"} />
        {(preorder || !card.inStock) && (
          <span className="absolute top-2 left-2">
            {preorder ? (
              <Badge tone="accent">{t.common.preorderBadge(t.format.dayMonth(preorder))}</Badge>
            ) : (
              <Badge tone="danger">{t.stock.out}</Badge>
            )}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <p className="flex items-center gap-1.5 font-mono text-xs text-mute">
          <GameDot game={card.game} />
          <span translate="no" className="truncate">
            {cardSpecLine(card, t)}
          </span>
        </p>
        <h3 translate="no" className="line-clamp-2 text-[0.9375rem] leading-snug font-semibold group-hover:underline group-hover:underline-offset-2">
          {card.name}
        </h3>
        <ConditionSlot card={card} />
      </div>

      <p className="tabular mt-auto text-lg leading-none font-bold">{t.format.vnd(card.priceVnd)}</p>
    </Link>
  );
}
