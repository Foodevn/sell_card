import { CardItem } from "@/components/card/card-item";
import type { CardDto } from "@/models/dto/card.dto";

interface CardListProps {
  cards: CardDto[];
  emptyMessage?: string;
}

// Nhận dữ liệu qua props; việc lấy dữ liệu do page (server) hoặc hook (client) lo.
export function CardList({ cards, emptyMessage = "Chưa có thẻ nào." }: CardListProps) {
  if (cards.length === 0) {
    return <p className="text-sm text-zinc-500">{emptyMessage}</p>;
  }

  return (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {cards.map((card) => (
        <li key={card.id}>
          <CardItem card={card} />
        </li>
      ))}
    </ul>
  );
}
