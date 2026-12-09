import "server-only";

import { toCardDto, type CardDto, type ListCardsQueryDto } from "@/models/dto/card.dto";
import { cardRepository } from "@/repositories/card.repository";

// Service: nghiệp vụ (quy tắc của shop). Không biết gì về HTTP hay giao diện,
// lấy dữ liệu qua repository và trả về DTO.
export const cardService = {
  async listCards(query: ListCardsQueryDto): Promise<CardDto[]> {
    const cards = await cardRepository.findMany(query);

    // Quy tắc hiển thị: thẻ còn hàng đứng trước, sau đó theo giá giảm dần.
    return cards
      .map(toCardDto)
      .sort((a, b) => Number(b.inStock) - Number(a.inStock) || b.priceVnd - a.priceVnd);
  },

  async getCard(id: string): Promise<CardDto | null> {
    const card = await cardRepository.findById(id);
    return card ? toCardDto(card) : null;
  },
};
