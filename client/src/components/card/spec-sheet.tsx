import type { ReactNode } from "react";

import { GAME_LABELS } from "@shared/constants/games";
import type { CardSummaryDto } from "@shared/models/dto/card.dto";
import { GameDot } from "@/components/ui/game-dot";
import { useMessages } from "@/i18n/messages";

// Bảng thông số kiểu phiếu kỹ thuật: nhãn bên trái (sans), giá trị bên phải (mono).
export function SpecSheet({ card }: { card: CardSummaryDto }) {
  const t = useMessages();
  const isCard = card.productType === "single" || card.productType === "graded";

  const rows: Array<[string, ReactNode]> = [
    [
      t.catalog.game,
      <span key="game" className="inline-flex items-center gap-2">
        <GameDot game={card.game} />
        {card.game ? GAME_LABELS[card.game] : t.card.allGames}
      </span>,
    ],
    [t.card.type, t.productTypes[card.productType]],
  ];

  if (card.productType !== "accessory") rows.push([t.catalog.set, `${card.setCode} · ${card.setName}`]);
  if (isCard) {
    rows.push([t.card.number, card.number], [t.card.rarity, card.rarity], [t.card.finish, t.cardFinishes[card.finish]]);
    if (card.firstEdition) rows.push([t.card.edition, "1st Edition"]);
  }
  if (card.productType !== "accessory") rows.push([t.card.language, `${card.language} · ${t.cardLanguages[card.language]}`]);
  if (card.grade) {
    rows.push(
      [t.card.grader, card.grade.company],
      [t.card.grade, card.grade.score],
      [t.card.certificate, `#${card.grade.certNumber}`],
    );
  }

  return (
    <dl className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)] text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="border-b border-rule px-4 py-3 text-mute sm:px-6">{label}</dt>
          <dd className="border-b border-rule px-4 py-3 font-mono break-words sm:px-6">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
