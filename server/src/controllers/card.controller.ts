import { parseListCardsQuery } from "@shared/models/dto/card.dto";

import { handle, queryOf, sendError } from "../lib/respond";
import { cardService } from "../services/card.service";

// Controller: nhận request, kiểm tra dữ liệu gửi lên, gọi service, trả response. Không chứa nghiệp vụ, không gọi database.

export const cardController = {
  home: handle("trang chủ", async (_request, response) => {
    response.json({ data: await cardService.getHome() });
  }),

  facets: handle("bộ lọc danh mục", async (_request, response) => {
    response.json({ data: await cardService.getFacets() });
  }),

  list: handle("danh mục", async (request, response) => {
    const query = parseListCardsQuery(queryOf(request));
    if (!query.ok) return sendError(request, response, 400, query.error);
    const { items, ...meta } = await cardService.listCards(query.data);
    response.json({ data: items, meta });
  }),

  detail: handle("chi tiết sản phẩm", async (request, response) => {
    const page = await cardService.getCardPage(String(request.params.id));
    if (!page) return sendError(request, response, 404, (t) => t.card.notFound);
    response.json({ data: page });
  }),
};
