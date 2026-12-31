import { CARD_CONDITION_LABELS, isCardCondition } from "@shared/constants/card-conditions";
import { CATALOG_PARAMS, type CatalogParam } from "@shared/constants/catalog";
import { GAME_LABELS, isGameCode } from "@shared/constants/games";
import { isCardLanguage, isProductType } from "@shared/constants/products";
import type { Messages } from "@shared/i18n/types";
import type { FacetOptionDto } from "@shared/models/dto/card.dto";

/** Tên của một lựa chọn lọc theo ngôn ngữ đang xem. Set, độ hiếm là tên trong dữ liệu shop nên giữ nguyên. */
export function facetLabel(param: CatalogParam, { value, name }: Pick<FacetOptionDto, "value" | "name">, t: Messages): string {
  if (param === CATALOG_PARAMS.type && isProductType(value)) return t.productTypes[value];
  if (param === CATALOG_PARAMS.game && isGameCode(value)) return GAME_LABELS[value];
  if (param === CATALOG_PARAMS.condition && isCardCondition(value)) return `${value} · ${CARD_CONDITION_LABELS[value]}`;
  if (param === CATALOG_PARAMS.language && isCardLanguage(value)) return t.cardLanguages[value];
  return name ?? value;
}
