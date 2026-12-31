import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import express, { type Express } from "express";

import { ROUTES } from "@shared/constants/routes";
import { SITE } from "@shared/constants/site";
import type { Locale } from "@shared/i18n/config";
import { shop as en } from "@shared/i18n/en/shop";
import type { Messages } from "@shared/i18n/types";
import { shop as vi } from "@shared/i18n/vi/shop";
import { cardSpecLine, shownSetName } from "@shared/lib/card";

import { config } from "./config";
import { localeOf } from "./lib/respond";
import { cardService } from "./services/card.service";

// Phục vụ bản build của client (npm run build, npm start). Trang React chỉ có một file index.html; trước khi gửi, server chèn
// tiêu đề, mô tả và ảnh đúng với đường dẫn, để Google, Zalo, Facebook (không chạy JavaScript) đọc được.

const MESSAGES: Record<Locale, Messages> = { vi, en };

interface PageHead {
  status: 200 | 404;
  title: string;
  description?: string;
  image?: string;
}

/** Trang riêng của từng người hoặc không có nội dung chung: không cho máy tìm kiếm lập chỉ mục. */
const PRIVATE_PATHS = /^\/(admin|account|login|reset-password|checkout)(\/|$)/;
/** Mọi đường dẫn trong client/src/router.tsx, trừ /cards/:id. */
const KNOWN_PATHS =
  /^\/(cards|cart|checkout|checkout\/success|orders|account|account\/orders|login|signup|forgot-password|reset-password|admin|admin\/(orders|products|users)(\/[^/]+)?|admin\/orders\/[^/]+\/packing-slip)?$/;

async function headOf(pathname: string, t: Messages): Promise<PageHead> {
  const missing = (title: string): PageHead => ({ status: 404, title: `${title} · ${SITE.name}` });

  const cardId = /^\/cards\/([^/]+)$/.exec(pathname)?.[1];
  if (cardId) {
    const card = await cardService.getCard(cardId);
    if (!card) return missing(t.meta.cardNotFound);
    return {
      status: 200,
      title: `${card.name} ${cardSpecLine(card, t)} · ${SITE.name}`,
      description: t.meta.cardDescription(card.name, shownSetName(card, t), t.format.vnd(card.priceVnd)),
      image: card.imageUrl ?? undefined,
    };
  }
  if (!KNOWN_PATHS.test(pathname)) return missing(t.meta.pageNotFound);
  if (pathname === ROUTES.cards) {
    return { status: 200, title: `${t.catalog.title} · ${SITE.name}`, description: t.meta.catalogDescription };
  }
  if (pathname === ROUTES.orderLookup) {
    return { status: 200, title: `${t.common.trackOrder} · ${SITE.name}`, description: t.meta.trackDescription };
  }
  return { status: 200, title: t.meta.siteTitle, description: t.meta.siteDescription };
}

const escapeHtml = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

function renderHead({ title, description, image }: PageHead, url: string): string {
  const meta = (attribute: "name" | "property", key: string, value: string | undefined) =>
    value ? `<meta ${attribute}="${key}" content="${escapeHtml(value)}" />` : "";
  return [
    `<title>${escapeHtml(title)}</title>`,
    meta("name", "description", description),
    meta("property", "og:site_name", SITE.name),
    meta("property", "og:type", "website"),
    meta("property", "og:title", title),
    meta("property", "og:description", description),
    meta("property", "og:url", url),
    meta("property", "og:image", image && new URL(image, config.siteUrl).href),
  ]
    .filter(Boolean)
    .join("\n    ");
}

/** Phần <title> mẫu trong client/index.html, thay bằng tiêu đề của từng trang. */
const HEAD_PATTERN = /<!--head-->[\s\S]*<!--\/head-->/;

export function serveClient(app: Express, clientDir: string = config.clientDir): boolean {
  const indexFile = path.join(clientDir, "index.html");
  if (!existsSync(indexFile)) return false;
  const template = readFileSync(indexFile, "utf8");

  // Tên file trong assets có mã băm nội dung: trình duyệt giữ mãi được.
  app.use("/assets", express.static(path.join(clientDir, "assets"), { immutable: true, maxAge: "1y", fallthrough: false }));
  app.use(express.static(clientDir, { index: false, maxAge: "1h" }));

  app.get("/{*path}", async (request, response) => {
    const locale = localeOf(request);
    const t = MESSAGES[locale];
    const pathname = request.path.replace(/(.)\/$/, "$1");
    // Không đọc được sản phẩm thì vẫn gửi trang, React sẽ tự báo lỗi.
    const head = await headOf(pathname, t).catch((error): PageHead => {
      console.error("[web] tiêu đề trang:", error);
      return { status: 200, title: t.meta.siteTitle, description: t.meta.siteDescription };
    });
    if (PRIVATE_PATHS.test(pathname)) response.set("X-Robots-Tag", "noindex");
    response
      .status(head.status)
      .set({ "Cache-Control": "no-cache", Vary: "Cookie" })
      .type("html")
      .send(
        template
          .replace(/<html lang="[^"]*"/, `<html lang="${locale}"`)
          // Hàm thay vì chuỗi: tên sản phẩm có "$&" cũng không bị hiểu thành lệnh thay thế.
          .replace(HEAD_PATTERN, () => renderHead(head, config.siteUrl + request.path)),
      );
  });
  return true;
}
