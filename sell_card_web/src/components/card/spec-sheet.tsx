import type { ReactNode } from "react";

import { GameDot } from "@/components/ui/game-dot";
import { GAME_LABELS } from "@/constants/games";
import { CARD_FINISH_LABELS, CARD_LANGUAGE_LABELS, PRODUCT_TYPE_LABELS } from "@/constants/products";
import type { CardSummaryDto } from "@/models/dto/card.dto";

// Bảng thông số kiểu phiếu kỹ thuật: nhãn bên trái (sans), giá trị bên phải (mono).
export function SpecSheet({ card }: { card: CardSummaryDto }) {
  const isCard = card.productType === "single" || card.productType === "graded";

  const rows: Array<[string, ReactNode]> = [
    [
      "Game",
      <span key="game" className="inline-flex items-center gap-2">
        <GameDot game={card.game} />
        {card.game ? GAME_LABELS[card.game] : "Dùng chung mọi game"}
      </span>,
    ],
    ["Loại", PRODUCT_TYPE_LABELS[card.productType]],
  ];

  if (card.productType !== "accessory") rows.push(["Set", `${card.setCode} · ${card.setName}`]);
  if (isCard) {
    rows.push(["Số thứ tự", card.number], ["Độ hiếm", card.rarity], ["Bản in", CARD_FINISH_LABELS[card.finish]]);
    if (card.firstEdition) rows.push(["Phiên bản", "1st Edition"]);
  }
  if (card.productType !== "accessory") rows.push(["Ngôn ngữ", `${card.language} · ${CARD_LANGUAGE_LABELS[card.language]}`]);
  if (card.grade) {
    rows.push(
      ["Hãng chấm", card.grade.company],
      ["Điểm", card.grade.score],
      ["Số chứng nhận", `#${card.grade.certNumber}`],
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
