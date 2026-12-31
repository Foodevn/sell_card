import { useEffect } from "react";

import { SITE } from "@shared/constants/site";

/** Tiêu đề tab trình duyệt: "Giỏ hàng · Card Vault". null: tiêu đề chung của web. */
export function useTitle(title: string | null, siteTitle: string = SITE.name) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE.name}` : siteTitle;
  }, [title, siteTitle]);
}
