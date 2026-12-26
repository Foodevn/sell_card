# Graph Report - sell_card  (2026-12-26)

## Corpus Check
- 158 files · ~78,015 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 4, .example 1, .ico 1)

## Summary
- 994 nodes · 3091 edges · 33 communities (27 shown, 6 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 98 edges (avg confidence: 0.86)
- Token cost: 353,204 input · 0 output

## Graph Freshness
- Built from commit: `f07f5210`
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
- CardSummaryDto
- Supabase Cloud Connection (configured, unused)
- Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến)
- OrderStatus
- next
- listing-picker.tsx
- useCatalogParams
- order.dto.ts
- card.mapper.ts
- TypeScript Config
- card.repository.ts
- order.service.ts
- Admin Order Actions
- constants/orders.ts
- card.service.ts
- Compose Web Service Config
- use-auth.ts
- CLAUDE.md
- format.ts
- Next.js and Vercel Logos
- File Icon Asset
- Globe Icon Asset
- Window Icon Asset

## God Nodes (most connected - your core abstractions)
1. `next` - 82 edges
2. `react` - 59 edges
3. `ROUTES` - 55 edges
4. `cx()` - 43 edges
5. `formatVnd()` - 42 edges
6. `CardArt()` - 23 edges
7. `FormNotice()` - 22 edges
8. `normalizePhone()` - 21 edges
9. `CardSummaryDto` - 20 edges
10. `OrderStatus` - 19 edges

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

## Communities (33 total, 6 thin omitted)

### Community 0 - "Auth Forms and Checkout"
Cohesion: 0.07
Nodes (70): react, ForgotPasswordPage(), metadata, LoginPage(), metadata, OrderLookupPage(), metadata, ResetPasswordGate() (+62 more)

### Community 1 - "icons.tsx"
Cohesion: 0.10
Nodes (29): CartPage(), metadata, CheckoutPage(), metadata, CardArtSource, CartSkeleton(), CartView(), lineMeta() (+21 more)

### Community 2 - "user.service.ts"
Cohesion: 0.05
Nodes (69): AdminUsersPage(), metadata, Users(), UsersSkeleton(), POST(), PATCH(), badRequest(), HTTP_STATUS (+61 more)

### Community 3 - "order.repository.ts"
Cohesion: 0.13
Nodes (21): @supabase/supabase-js, createAdminClient(), ORDER_LISTING_SELECT, ORDER_SELECT, OrderEventRow, OrderItemRow, OrderListing, OrderListingRow (+13 more)

### Community 4 - "Order and User Detail Views"
Cohesion: 0.09
Nodes (53): Admin Order Detail and Packing Slip (/admin/orders/[code]), PackingSlip(), PackingSlipPage(), AdminOrderPage(), OrderDetail(), Rows(), Section(), AdminOrdersPage() (+45 more)

### Community 5 - "main-layout.tsx"
Cohesion: 0.14
Nodes (22): CardsPage(), Catalog(), CatalogShell(), CatalogSkeleton(), metadata, ActiveFilterChips(), Chip, hrefWithout() (+14 more)

### Community 6 - "Dependencies and Lint Rules"
Cohesion: 0.07
Nodes (34): eslint, eslint-config-next, react-dom, tailwindcss, @tailwindcss/turbopack, @types/node, @types/react, @types/react-dom (+26 more)

### Community 7 - "order.controller.ts"
Cohesion: 0.15
Nodes (5): FAILURE_STATUS, orderController, parseOrderCode(), parsePaymentChange(), OrderActionResult

### Community 8 - "Card DTOs and Query Parsing"
Cohesion: 0.19
Nodes (17): isCardCondition(), isSortOption(), isCardLanguage(), isProductType(), cheapest(), DEFAULT_LIMIT, isAnyString(), listCardsQuery() (+9 more)

### Community 9 - "Layered Architecture (app -> controllers -> services -> repositories -> database)"
Cohesion: 0.12
Nodes (16): app/ Layer (Next.js routing only), components/ (props-driven UI: ui/ and feature folders), constants/ (shared constants: games, card conditions, routes), controllers/ Layer (HTTP input validation), hooks/ (Client Component state and API calls), layouts/ (page frames: main-layout, admin-layout), lib/ (layer-agnostic utilities and lib/supabase), models/ and models/dto/ (DB types and I/O DTOs) (+8 more)

### Community 10 - "CardSummaryDto"
Cohesion: 0.18
Nodes (17): CardItemProps, CardListProps, CardCondition, SortOption, CardFinish, CardLanguage, GradingCompany, Card (+9 more)

### Community 11 - "Supabase Cloud Connection (configured, unused)"
Cohesion: 0.09
Nodes (36): Planned Supabase Clients (lib/supabase/client.ts and server.ts), .env.local Supabase Variables (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY), Supabase Cloud Connection (configured, unused), @supabase/ssr, AGENTS.md: Next.js Agent Instructions (generated by next dev), experimental.agentFeedback Workflow (anonymized Next.js feedback), experimental.agentUpgrade Workflow (Next.js upgrade reminders), Bundled Next.js Docs (node_modules/next/dist/docs/) (+28 more)

### Community 12 - "Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến)"
Cohesion: 0.05
Nodes (59): name, services, volumes, web_next, web_node_modules, Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến), addresses table, Admin Panel Plan (products, CSV/Excel import, reference prices, orders/refunds, reports, staff roles, audit log) (+51 more)

### Community 13 - "OrderStatus"
Cohesion: 0.26
Nodes (16): PaymentMethodId, ShippingMethodId, OrderStatus, PaymentStatus, PlaceOrderInput, PlaceOrderResult, ListOrdersQueryDto, OrderBaseDto (+8 more)

### Community 14 - "next"
Cohesion: 0.06
Nodes (51): next, nextConfig, AdminGroupLayout(), metadata, ShopLayout(), metadata, AdminNav(), AdminNavFallback() (+43 more)

### Community 15 - "listing-picker.tsx"
Cohesion: 0.36
Nodes (6): STOCK_CLASS, STOCK_TEXT, ConditionMeter(), CARD_CONDITION_LABELS, CARD_CONDITION_LEVELS, StockState

### Community 17 - "order.dto.ts"
Cohesion: 0.19
Nodes (20): isCheckoutPaymentMethodId(), isShippingMethodId(), isOrderSortOption(), isOrderStatus(), asRecord(), maskPhone(), OrderItemDto, ORDERS_PAGE_SIZE (+12 more)

### Community 18 - "card.mapper.ts"
Cohesion: 0.29
Nodes (9): CARD_CONDITIONS, CatalogProductRow, conditionRank(), ListingRow, PriceHistoryRow, rarityOf(), toCard(), toListings() (+1 more)

### Community 19 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 20 - "card.repository.ts"
Cohesion: 0.17
Nodes (12): CACHE_TAGS, normalize(), cardRepository, fetchCatalogRows(), loadCards, matchesKeyword(), PublicClient, selectCatalogPage() (+4 more)

### Community 21 - "order.service.ts"
Cohesion: 0.11
Nodes (16): MAX_ORDER_LINE_QUANTITY, OrderItemArtDto, OrderLookupDto, OrderPageDto, OrderStatusChangeDto, OrderTrackingDto, PaymentChangeStatus, toOrderSummaryDto() (+8 more)

### Community 22 - "Admin Order Actions"
Cohesion: 0.16
Nodes (13): Block(), ConfirmWithReason(), Notice, OrderActions(), change(), run(), AdminOrderActions, adminOrderActions (+5 more)

### Community 23 - "constants/orders.ts"
Cohesion: 0.16
Nodes (14): ORDER_CODE_PATTERN, ORDER_PARAMS, ORDER_PROGRESS, ORDER_PROGRESS_LABELS, ORDER_SORT_LABELS, ORDER_SORT_OPTIONS, ORDER_STATUS_LABELS, ORDER_STATUSES (+6 more)

### Community 24 - "card.service.ts"
Cohesion: 0.15
Nodes (13): GAME_CODES, GAME_COLORS, GAME_LABELS, GAME_SHORT_LABELS, GameCode, CARD_FINISH_LABELS, CARD_LANGUAGE_LABELS, CARD_LANGUAGES (+5 more)

### Community 25 - "Compose Web Service Config"
Cohesion: 0.14
Nodes (14): context, dockerfile, SUPABASE_INTERNAL_URL, WATCH_POLL_INTERVAL_MS, WATCHPACK_POLLING, web, build, environment (+6 more)

### Community 26 - "use-auth.ts"
Cohesion: 0.11
Nodes (18): AuthActions, AuthResult, callbackUrl(), createAuthActions(), currentNext(), failed(), goNext(), OAuthProvider (+10 more)

### Community 28 - "format.ts"
Cohesion: 0.05
Nodes (74): CardDetail(), CardDetailPage(), DetailSkeleton(), generateMetadata(), DropBento(), GameStrip(), Hero(), HomePage() (+66 more)

## Ambiguous Edges - Review These
- `Color and Font Palette (accent #FF6B1A; Silkscreen / JetBrains Mono / Be Vietnam Pro)` → `Geist Font via next/font (create-next-app boilerplate)`  [AMBIGUOUS]
  README.md · relation: conceptually_related_to

## Knowledge Gaps
- **9 isolated node(s):** `experimental.agentFeedback Workflow (anonymized Next.js feedback)`, `experimental.agentUpgrade Workflow (Next.js upgrade reminders)`, `Bundled Next.js Docs (node_modules/next/dist/docs/)`, `Card Detail Page (zoomable image, price history chart, other printings)`, `next.svg - Next.js Wordmark Logo` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 215 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `Auth Forms and Checkout`, `icons.tsx`, `user.service.ts`, `Order and User Detail Views`, `main-layout.tsx`, `Dependencies and Lint Rules`, `order.controller.ts`, `Layered Architecture (app -> controllers -> services -> repositories -> database)`, `Supabase Cloud Connection (configured, unused)`, `Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến)`, `listing-picker.tsx`, `card.repository.ts`, `Admin Order Actions`, `constants/orders.ts`, `use-auth.ts`, `format.ts`?**
  _High betweenness centrality (0.255) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `next` (e.g. with `Tech Stack Roles (Next.js App Router + Supabase, Vercel, Singapore region)` and `README: sell_card_web Developer Guide`) actually correct?**
  _`next` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `experimental.agentFeedback Workflow (anonymized Next.js feedback)`, `experimental.agentUpgrade Workflow (Next.js upgrade reminders)`, `Bundled Next.js Docs (node_modules/next/dist/docs/)` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Auth Forms and Checkout` be split into smaller, more focused modules?**
  _Cohesion score 0.06954930221917181 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Auth Forms and Checkout` to `icons.tsx`, `user.service.ts`, `Order and User Detail Views`, `main-layout.tsx`, `Dependencies and Lint Rules`, `OrderStatus`, `next`, `listing-picker.tsx`, `card.repository.ts`, `order.service.ts`, `Admin Order Actions`, `card.service.ts`, `use-auth.ts`, `format.ts`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **Should `icons.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1036036036036036 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Color and Font Palette (accent #FF6B1A; Silkscreen / JetBrains Mono / Be Vietnam Pro)` and `Geist Font via next/font (create-next-app boilerplate)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._