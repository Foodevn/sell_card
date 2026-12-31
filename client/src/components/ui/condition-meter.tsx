import {
  CARD_CONDITION_LABELS,
  CARD_CONDITION_LEVELS,
  type CardCondition,
} from "@shared/constants/card-conditions";

// Tình trạng thẻ hiện bằng thanh 5 ô (NM = 5 ô, DMG = 1 ô) + mã tình trạng.
// Không dùng màu xanh/đỏ để tránh nhầm với màu còn hàng / hết hàng.
export function ConditionMeter({ condition }: { condition: CardCondition }) {
  const level = CARD_CONDITION_LEVELS[condition];

  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold">
      <span aria-hidden="true" className="flex gap-[2px]">
        {[1, 2, 3, 4, 5].map((step) => (
          <span
            key={step}
            className={step <= level ? "size-[7px] bg-ink" : "size-[7px] border border-rule"}
          />
        ))}
      </span>
      <abbr title={CARD_CONDITION_LABELS[condition]} className="no-underline">
        {condition}
      </abbr>
    </span>
  );
}
