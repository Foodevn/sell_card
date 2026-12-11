import "server-only";

import { ORDER_STATUSES, type OrderSortOption } from "@/constants/orders";
import { toCardSummaryDto } from "@/models/dto/card.dto";
import {
  toOrderDetailDto,
  toOrderSummaryDto,
  toOrderTrackingDto,
  type ListOrdersQueryDto,
  type OrderDetailDto,
  type OrderItemArtDto,
  type OrderLookupDto,
  type OrderPageDto,
  type OrderStatsDto,
  type OrderSummaryDto,
  type OrderTrackingDto,
} from "@/models/dto/order.dto";
import type { Order } from "@/models/order.model";
import { cardRepository } from "@/repositories/card.repository";
import { orderRepository } from "@/repositories/order.repository";

// Service đơn hàng: danh sách / chi tiết cho quản trị, tra cứu và xác nhận đơn cho khách.

const SORTERS: Record<OrderSortOption, (a: Order, b: Order) => number> = {
  newest: (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  oldest: (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
  "total-desc": (a, b) => b.totalVnd - a.totalVnd,
};

/** Ảnh thẻ của từng dòng sản phẩm, lấy từ danh mục hiện tại (null nếu sản phẩm đã bị gỡ). */
async function artLookup(order: Order): Promise<(cardId: string) => OrderItemArtDto | null> {
  const cards = await Promise.all(order.items.map((item) => cardRepository.findById(item.cardId)));
  const arts = new Map<string, OrderItemArtDto>();
  for (const card of cards) {
    if (!card) continue;
    const { id, name, productType, setCode, setName, number, rarity, language, art, finish, grade, imageUrl } =
      toCardSummaryDto(card);
    arts.set(id, { id, name, productType, setCode, setName, number, rarity, language, art, finish, grade, imageUrl });
  }
  return (cardId) => arts.get(cardId) ?? null;
}

export const orderService = {
  async listOrders(query: ListOrdersQueryDto): Promise<OrderPageDto> {
    const orders = await orderRepository.findMany(query);
    const sorted = [...orders].sort(SORTERS[query.sort]);

    const pageCount = Math.max(1, Math.ceil(sorted.length / query.limit));
    const page = Math.min(query.page, pageCount);
    const start = (page - 1) * query.limit;

    return {
      items: sorted.slice(start, start + query.limit).map(toOrderSummaryDto),
      total: sorted.length,
      page,
      pageCount,
      limit: query.limit,
    };
  },

  async getStats(): Promise<OrderStatsDto> {
    const orders = await orderRepository.findAll();
    return {
      total: orders.length,
      byStatus: Object.fromEntries(
        ORDER_STATUSES.map((status) => [status, orders.filter((order) => order.status === status).length]),
      ) as OrderStatsDto["byStatus"],
    };
  },

  /** Chi tiết đầy đủ cho quản trị. */
  async getOrder(code: string): Promise<OrderDetailDto | null> {
    const order = await orderRepository.findByCode(code);
    return order ? toOrderDetailDto(order, await artLookup(order)) : null;
  },

  /** Đơn của một người dùng, mới trước (trang chi tiết người dùng). */
  async listOrdersByUser(userId: string): Promise<OrderSummaryDto[]> {
    const orders = await orderRepository.findByUser(userId);
    return [...orders].sort(SORTERS.newest).map(toOrderSummaryDto);
  },

  /** Khách tra cứu: mã đơn và số điện thoại người nhận phải khớp. */
  async lookupOrder({ code, phone }: OrderLookupDto): Promise<OrderTrackingDto | null> {
    const order = await orderRepository.findByCode(code);
    if (!order || order.recipient.phone !== phone) return null;
    return toOrderTrackingDto(order, await artLookup(order), { withRecipient: true });
  },

  /** Trang đặt hàng thành công: chỉ có mã đơn nên không trả thông tin người nhận. */
  async getOrderConfirmation(code: string): Promise<OrderTrackingDto | null> {
    const order = await orderRepository.findByCode(code);
    return order ? toOrderTrackingDto(order, await artLookup(order), { withRecipient: false }) : null;
  },
};
