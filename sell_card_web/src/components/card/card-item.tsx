import { Badge } from "@/components/ui/badge";
import { CARD_CONDITION_LABELS } from "@/constants/card-conditions";
import { GAME_LABELS } from "@/constants/games";
import type { CardDto } from "@/models/dto/card.dto";

const priceFormatter = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" });

interface CardItemProps {
  card: CardDto;
}

export function CardItem({ card }: CardItemProps) {
  return (
    <article className="flex h-full flex-col gap-2 rounded-lg border border-black/10 p-4 dark:border-white/15">
      <p className="text-xs text-zinc-500">{GAME_LABELS[card.game]}</p>
      <h3 className="font-semibold">{card.name}</h3>
      <p className="font-mono text-xs text-zinc-500">
        {card.setCode} · {card.number} ·{" "}
        <abbr title={CARD_CONDITION_LABELS[card.condition]}>{card.condition}</abbr>
      </p>
      <div className="mt-auto flex items-center justify-between gap-2">
        <span className="text-lg font-bold">{priceFormatter.format(card.priceVnd)}</span>
        <Badge tone={card.inStock ? "success" : "danger"}>
          {card.inStock ? "Còn hàng" : "Hết hàng"}
        </Badge>
      </div>
    </article>
  );
}
