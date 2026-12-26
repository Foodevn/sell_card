# Graph Report - sell_card  (2026-12-26)

## Corpus Check
- 180 files · ~89,705 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 4, .example 1, .ico 1)

## Summary
- 1157 nodes · 3660 edges · 45 communities (40 shown, 5 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 100 edges (avg confidence: 0.86)
- Token cost: 353,204 input · 0 output

## Graph Freshness
- Built from commit: `517ddf04`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Auth Forms and Checkout
- icons.tsx
- user.service.ts
- order.repository.ts
- Order and User Detail Views
- main-layout.tsx
- Dependencies and Lint Rules
- order.controller.ts
- Card DTOs and Query Parsing
- Layered Architecture (app -> controllers -> services -> repositories -> database)
- card-item.tsx
- Supabase Cloud Connection (configured, unused)
- Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến)
- OrderStatus
- main-layout.tsx
- listing-editor.tsx
- product.dto.ts
- order.dto.ts
- card.mapper.ts
- TypeScript Config
- product.service.ts
- order.service.ts
- Admin Order Actions
- constants/orders.ts
- product-form.tsx
- Compose Web Service Config
- use-auth.ts
- CLAUDE.md
- card-art.tsx
- routes.ts
- Next.js and Vercel Logos
- File Icon Asset
- Globe Icon Asset
- Window Icon Asset
- product.controller.ts
- confirm/route.ts
- next
- admin/orders/page.tsx
- cards/[id]/page.tsx
- admin-layout.tsx
- (shop)/page.tsx
- new/page.tsx
- app/layout.tsx
- PriceHistoryChart
- header-search.tsx

## God Nodes (most connected - your core abstractions)
1. `next` - 97 edges
2. `react` - 66 edges
3. `ROUTES` - 63 edges
4. `cx()` - 51 edges
5. `formatVnd()` - 49 edges
6. `FormNotice()` - 29 edges
7. `CardArt()` - 27 edges
8. `CardCondition` - 22 edges
9. `normalizePhone()` - 21 edges
10. `CardSummaryDto` - 20 edges

## Surprising Connections (you probably didn't know these)
- `Tech Stack Roles (Next.js App Router + Supabase, Vercel, Singapore region)` --references--> `next`  [INFERRED]
  docs/spec.md → sell_card_web/package.json
- `README: sell_card_web Developer Guide` --references--> `next`  [INFERRED]
  README.md → sell_card_web/package.json
- `Tech Stack Roles (Next.js App Router + Supabase, Vercel, Singapore region)` --references--> `tailwindcss`  [INFERRED]
  docs/spec.md → sell_card_web/package.json
- `Publishable Key in Browser, Data Guarded by RLS` --semantically_similar_to--> `RLS on Every Table (anon key public, service_role server-only)`  [INFERRED] [semantically similar]
  README.md → docs/spec.md
- `Polling Hot Reload (WATCH_POLL_INTERVAL_MS)` --semantically_similar_to--> `compose.yaml Plan (web service, code mount, node_modules/.next volumes, WATCHPACK_POLLING)`  [INFERRED] [semantically similar]
  README.md → docs/spec.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Planned SQL file: tables, RLS policies, stock-decrement function** — docs_spec_data_model, docs_spec_rls_all_tables, docs_spec_oversell_prevention [EXTRACTED 1.00]
- **Supabase SSR session integration modules (shared fixed cookie)** — sell_card_web_src_lib_supabase_config, sell_card_web_src_lib_supabase_client, sell_card_web_src_lib_supabase_server, sell_card_web_src_lib_supabase_proxy, sell_card_web_src_proxy [EXTRACTED 1.00]
- **Client hooks stubbed until backend is wired (report 'not connected', no fake success)** — sell_card_web_src_hooks_use_auth, sell_card_web_src_hooks_use_orders, sell_card_web_src_hooks_use_admin_order_actions, sell_card_web_src_hooks_use_admin_user_actions [INFERRED 0.85]
- **create-next-app Default Public Assets** — sell_card_web_public_file, sell_card_web_public_globe, sell_card_web_public_next, sell_card_web_public_vercel, sell_card_web_public_window [INFERRED 0.85]
- **Muted-Gray 16x16 Glyph Icon Set** — sell_card_web_public_file, sell_card_web_public_globe, sell_card_web_public_window [INFERRED 0.95]

## Communities (45 total, 5 thin omitted)

### Community 0 - "Auth Forms and Checkout"
Cohesion: 0.07
Nodes (69): Checkout and Order Success Flow (placeOrder -> /checkout/success), react, CheckoutPage(), metadata, metadata, OrderLookupPage(), ForgotPasswordForm(), onSubmit() (+61 more)

### Community 1 - "icons.tsx"
Cohesion: 0.12
Nodes (23): CartPage(), metadata, CardArtSource, defaultListing(), ListingPicker(), handleAdd(), STOCK_CLASS, STOCK_TEXT (+15 more)

### Community 2 - "user.service.ts"
Cohesion: 0.05
Nodes (72): AdminUsersPage(), metadata, Users(), UsersSkeleton(), POST(), PATCH(), badRequest(), HTTP_STATUS (+64 more)

### Community 3 - "order.repository.ts"
Cohesion: 0.15
Nodes (19): ORDER_LISTING_SELECT, ORDER_SELECT, OrderEventRow, OrderItemRow, OrderListing, OrderListingRow, OrderRow, toOrder() (+11 more)

### Community 4 - "Order and User Detail Views"
Cohesion: 0.08
Nodes (63): Admin Order Detail and Packing Slip (/admin/orders/[code]), PackingSlip(), PackingSlipPage(), AdminOrderPage(), OrderDetail(), Rows(), Section(), AdminProductPage() (+55 more)

### Community 5 - "main-layout.tsx"
Cohesion: 0.12
Nodes (22): CardsPage(), Catalog(), CatalogShell(), CatalogSkeleton(), metadata, ActiveFilterChips(), Chip, hrefWithout() (+14 more)

### Community 6 - "Dependencies and Lint Rules"
Cohesion: 0.07
Nodes (34): eslint, eslint-config-next, react-dom, tailwindcss, @tailwindcss/turbopack, @types/node, @types/react, @types/react-dom (+26 more)

### Community 7 - "order.controller.ts"
Cohesion: 0.15
Nodes (5): Customer Order Lookup (/orders via POST /api/orders/lookup), FAILURE_STATUS, orderController, parseOrderCode(), OrderActionResult

### Community 8 - "Card DTOs and Query Parsing"
Cohesion: 0.15
Nodes (20): isCardCondition(), isSortOption(), SortOption, isGameCode(), isCardLanguage(), isProductType(), CardPageDto, cheapest() (+12 more)

### Community 9 - "Layered Architecture (app -> controllers -> services -> repositories -> database)"
Cohesion: 0.40
Nodes (9): app/ Layer (Next.js routing only), components/ (props-driven UI: ui/ and feature folders), constants/ (shared constants: games, card conditions, routes), controllers/ Layer (HTTP input validation), hooks/ (Client Component state and API calls), lib/ (layer-agnostic utilities and lib/supabase), models/ and models/dto/ (DB types and I/O DTOs), repositories/ Layer (sole database access) (+1 more)

### Community 10 - "card-item.tsx"
Cohesion: 0.19
Nodes (14): generateMetadata(), CardItem(), CardItemProps, ConditionSlot(), CardListProps, COLUMNS, MoverColumn(), MoverRow() (+6 more)

### Community 11 - "Supabase Cloud Connection (configured, unused)"
Cohesion: 0.09
Nodes (30): Planned Supabase Clients (lib/supabase/client.ts and server.ts), .env.local Supabase Variables (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY), Supabase Cloud Connection (configured, unused), @supabase/ssr, @supabase/supabase-js, AGENTS.md: Next.js Agent Instructions (generated by next dev), experimental.agentFeedback Workflow (anonymized Next.js feedback), experimental.agentUpgrade Workflow (Next.js upgrade reminders) (+22 more)

### Community 12 - "Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến)"
Cohesion: 0.06
Nodes (56): name, services, volumes, web_next, web_node_modules, Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến), addresses table, Admin Panel Plan (products, CSV/Excel import, reference prices, orders/refunds, reports, staff roles, audit log) (+48 more)

### Community 13 - "OrderStatus"
Cohesion: 0.30
Nodes (15): PaymentMethodId, ShippingMethodId, OrderStatus, PaymentStatus, PlaceOrderInput, ListOrdersQueryDto, OrderBaseDto, OrderDetailDto (+7 more)

### Community 14 - "main-layout.tsx"
Cohesion: 0.18
Nodes (18): ShopLayout(), AccountMenu(), getViewer, AccountLink(), GuestAccountLink(), AdminLink(), MainNav(), MainNavFallback() (+10 more)

### Community 15 - "listing-editor.tsx"
Cohesion: 0.10
Nodes (26): AddCondition(), onSubmit(), ListingRow(), onChangeStock(), onSavePrice(), Notice, STOCK_MODE_LABELS, StockMode (+18 more)

### Community 16 - "product.dto.ts"
Cohesion: 0.11
Nodes (31): INVENTORY_TYPE_LABELS, InventoryType, isProductSortOption(), isProductState(), LOW_STOCK_THRESHOLD, MAX_PRICE_VND, MAX_STOCK_CHANGE, PRODUCT_PARAMS (+23 more)

### Community 17 - "order.dto.ts"
Cohesion: 0.15
Nodes (22): isCheckoutPaymentMethodId(), isShippingMethodId(), isOrderSortOption(), isOrderStatus(), asRecord(), maskPhone(), OrderEventDto, OrderItemDto (+14 more)

### Community 18 - "card.mapper.ts"
Cohesion: 0.29
Nodes (9): Listing, CatalogProductRow, conditionRank(), ListingRow, PriceHistoryRow, rarityOf(), toCard(), toListings() (+1 more)

### Community 19 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 20 - "product.service.ts"
Cohesion: 0.08
Nodes (24): normalize(), AdminProductDetailDto, AdminProductDto, matchesState(), ProductPageDto, toAdminProductDto(), toInventoryChangeDto(), matchesKeyword() (+16 more)

### Community 21 - "order.service.ts"
Cohesion: 0.12
Nodes (13): MAX_ORDER_LINE_QUANTITY, OrderItemArtDto, OrderLookupDto, OrderPageDto, toOrderSummaryDto(), orderRepository, checkLines(), currentProfile (+5 more)

### Community 22 - "Admin Order Actions"
Cohesion: 0.14
Nodes (15): Block(), ConfirmWithReason(), Notice, OrderActions(), change(), run(), AdminOrderActions, adminOrderActions (+7 more)

### Community 23 - "constants/orders.ts"
Cohesion: 0.18
Nodes (12): ORDER_CODE_PATTERN, ORDER_PARAMS, ORDER_PROGRESS, ORDER_PROGRESS_LABELS, ORDER_SORT_LABELS, ORDER_SORT_OPTIONS, ORDER_STATUSES, OrderProgressStep (+4 more)

### Community 24 - "product-form.tsx"
Cohesion: 0.12
Nodes (33): GAME_CODES, GAME_LABELS, GameCode, CARD_FINISH_LABELS, CARD_FINISHES, CARD_LANGUAGE_LABELS, CARD_LANGUAGES, CardFinish (+25 more)

### Community 25 - "Compose Web Service Config"
Cohesion: 0.14
Nodes (14): context, dockerfile, SUPABASE_INTERNAL_URL, WATCH_POLL_INTERVAL_MS, WATCHPACK_POLLING, web, build, environment (+6 more)

### Community 26 - "use-auth.ts"
Cohesion: 0.11
Nodes (19): AuthActions, AuthResult, callbackUrl(), createAuthActions(), currentNext(), failed(), goNext(), OAuthProvider (+11 more)

### Community 28 - "card-art.tsx"
Cohesion: 0.18
Nodes (16): AccessoryShape(), AccessoryTile(), ArtShapes(), BackSide(), buildCircles(), CardArt(), CardArtProps, CardFace() (+8 more)

### Community 29 - "routes.ts"
Cohesion: 0.13
Nodes (14): ForgotPasswordPage(), metadata, LoginPage(), metadata, metadata, ResetPasswordGate(), ResetPasswordPage(), metadata (+6 more)

### Community 34 - "product.controller.ts"
Cohesion: 0.15
Nodes (23): CACHE_TAGS, isCardFinish(), isGradingCompany(), badRequest(), FAILURE_STATUS, handleWrite(), ParseResult, asRecord() (+15 more)

### Community 35 - "confirm/route.ts"
Cohesion: 0.19
Nodes (18): GET(), fail(), EMAIL_OTP_TYPES, GET(), isEmailOtpType(), redirectTo(), POST(), AUTH_CALLBACK_ERRORS (+10 more)

### Community 36 - "next"
Cohesion: 0.13
Nodes (4): next, nextConfig, cardController, productController

### Community 37 - "admin/orders/page.tsx"
Cohesion: 0.19
Nodes (16): AdminOrdersPage(), metadata, Orders(), AdminProductsPage(), metadata, Products(), OrderFilters(), OrderStatusTabs() (+8 more)

### Community 38 - "cards/[id]/page.tsx"
Cohesion: 0.22
Nodes (16): CardDetail(), CardDetailPage(), DetailSkeleton(), CardViewer(), SpecSheet(), CatalogToolbar(), CartButton(), BoxIcon() (+8 more)

### Community 39 - "admin-layout.tsx"
Cohesion: 0.20
Nodes (15): layouts/ (page frames: main-layout, admin-layout), AdminGroupLayout(), metadata, AdminNav(), AdminNavFallback(), ITEMS, NavLinks(), AdminFrame() (+7 more)

### Community 40 - "(shop)/page.tsx"
Cohesion: 0.21
Nodes (16): DropBento(), GameStrip(), Hero(), HomePage(), NewArrivals(), PriceWatch(), TRUST_ITEMS, TrustBand() (+8 more)

### Community 41 - "new/page.tsx"
Cohesion: 0.22
Nodes (9): AdminNewProductPage(), metadata, NewProduct(), Field(), ProductForm(), onSubmit(), readListings(), Section() (+1 more)

### Community 42 - "app/layout.tsx"
Cohesion: 0.25
Nodes (5): beVietnam, jetbrainsMono, metadata, silkscreen, viewport

### Community 43 - "PriceHistoryChart"
Cohesion: 0.32
Nodes (3): axisLabel(), niceStep(), PriceHistoryChart()

### Community 44 - "header-search.tsx"
Cohesion: 0.43
Nodes (5): HeaderSearch(), SearchIcon(), SearchResult, useCardSearch(), useDebounce()

## Ambiguous Edges - Review These
- `Color and Font Palette (accent #FF6B1A; Silkscreen / JetBrains Mono / Be Vietnam Pro)` → `Geist Font via next/font (create-next-app boilerplate)`  [AMBIGUOUS]
  README.md · relation: conceptually_related_to

## Knowledge Gaps
- **9 isolated node(s):** `experimental.agentFeedback Workflow (anonymized Next.js feedback)`, `experimental.agentUpgrade Workflow (Next.js upgrade reminders)`, `Bundled Next.js Docs (node_modules/next/dist/docs/)`, `Card Detail Page (zoomable image, price history chart, other printings)`, `next.svg - Next.js Wordmark Logo` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 251 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `Auth Forms and Checkout`, `icons.tsx`, `user.service.ts`, `Order and User Detail Views`, `main-layout.tsx`, `Dependencies and Lint Rules`, `order.controller.ts`, `card-item.tsx`, `Supabase Cloud Connection (configured, unused)`, `Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến)`, `main-layout.tsx`, `listing-editor.tsx`, `product.dto.ts`, `Admin Order Actions`, `constants/orders.ts`, `product-form.tsx`, `use-auth.ts`, `card-art.tsx`, `routes.ts`, `product.controller.ts`, `confirm/route.ts`, `admin/orders/page.tsx`, `cards/[id]/page.tsx`, `admin-layout.tsx`, `(shop)/page.tsx`, `new/page.tsx`, `app/layout.tsx`, `header-search.tsx`?**
  _High betweenness centrality (0.211) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `next` (e.g. with `Tech Stack Roles (Next.js App Router + Supabase, Vercel, Singapore region)` and `README: sell_card_web Developer Guide`) actually correct?**
  _`next` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `experimental.agentFeedback Workflow (anonymized Next.js feedback)`, `experimental.agentUpgrade Workflow (Next.js upgrade reminders)`, `Bundled Next.js Docs (node_modules/next/dist/docs/)` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Auth Forms and Checkout` be split into smaller, more focused modules?**
  _Cohesion score 0.06989247311827956 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Auth Forms and Checkout` to `icons.tsx`, `user.service.ts`, `Order and User Detail Views`, `main-layout.tsx`, `Dependencies and Lint Rules`, `card-item.tsx`, `main-layout.tsx`, `listing-editor.tsx`, `product.service.ts`, `order.service.ts`, `Admin Order Actions`, `product-form.tsx`, `use-auth.ts`, `card-art.tsx`, `routes.ts`, `admin/orders/page.tsx`, `cards/[id]/page.tsx`, `admin-layout.tsx`, `(shop)/page.tsx`, `new/page.tsx`, `PriceHistoryChart`, `header-search.tsx`?**
  _High betweenness centrality (0.126) - this node is a cross-community bridge._
- **Should `icons.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12433862433862433 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Color and Font Palette (accent #FF6B1A; Silkscreen / JetBrains Mono / Be Vietnam Pro)` and `Geist Font via next/font (create-next-app boilerplate)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._