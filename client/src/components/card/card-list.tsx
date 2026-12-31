import type { ReactNode } from "react";

import { cx } from "@shared/lib/format";
import type { CardSummaryDto } from "@shared/models/dto/card.dto";
import { CardItem } from "@/components/card/card-item";
import { useMessages } from "@/i18n/messages";

interface CardListProps {
  cards: CardSummaryDto[];
  /** Nội dung khi không có thẻ nào (nên kèm hành động, ví dụ link xoá bộ lọc). */
  empty?: ReactNode;
  /** "dense": 2 cột điện thoại, 4–5 cột máy tính (trang danh mục). "showcase": tối đa 4 cột. */
  variant?: "dense" | "showcase";
  /** Số ô đầu tiên được tải ảnh sớm. */
  priorityCount?: number;
}

const COLUMNS = {
  dense: "grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5",
  showcase: "grid-cols-2 md:grid-cols-4",
} as const;

// Lưới kẻ ô như tủ trưng bày: mỗi ô có viền phải + dưới; khung ngoài cắt viền phải của cột cuối.
export function CardList({ cards, empty, variant = "dense", priorityCount = 0 }: CardListProps) {
  const t = useMessages();
  if (cards.length === 0) {
    return <div className="px-4 py-16 text-center text-mute">{empty ?? t.common.noProducts}</div>;
  }

  return (
    <div className="overflow-hidden">
      <ul className={cx("-mr-px grid", COLUMNS[variant])}>
        {cards.map((card, index) => (
          <li key={card.id} className="border-r border-b border-rule">
            <CardItem card={card} priority={index < priorityCount} />
          </li>
        ))}
      </ul>
    </div>
  );
}
