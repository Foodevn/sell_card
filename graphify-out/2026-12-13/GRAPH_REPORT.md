# Graph Report - sell_card  (2026-12-13)

## Corpus Check
- 158 files · ~77,455 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 4, .example 1, .ico 1)

## Summary
- 991 nodes · 3081 edges · 39 communities (33 shown, 6 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 98 edges (avg confidence: 0.86)
- Token cost: 353,204 input · 0 output

## Graph Freshness
- Built from commit: `1a1d3978`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Auth Forms and Checkout
- icons.tsx
- user.dto.ts
- order.repository.ts
- Order and User Detail Views
- main-layout.tsx
- Dependencies and Lint Rules
- order.controller.ts
- Card DTOs and Query Parsing
- admin/orders/page.tsx
- card.repository.ts
- Supabase Cloud Connection (configured, unused)
- Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến)
- OrderStatus
- next
- listing-picker.tsx
- (shop)/page.tsx
- order.dto.ts
- card.service.ts
- TypeScript Config
- user.repository.ts
- order.service.ts
- Admin Order Actions
- constants/orders.ts
- cards/[id]/page.tsx
- Compose Web Service Config
- Auth Action Stubs
- CLAUDE.md
- card-art.tsx
- users/[id]/route.ts
- Next.js and Vercel Logos
- File Icon Asset
- Globe Icon Asset
- Window Icon Asset
- user-actions.tsx
- CardSummaryDto
- user.service.ts
- users/page.tsx
- constants/users.ts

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
10. `toAuthNotice()` - 19 edges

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

## Communities (39 total, 6 thin omitted)

### Community 0 - "Auth Forms and Checkout"
Cohesion: 0.06
Nodes (80): react, metadata, OrderLookupPage(), ForgotPasswordForm(), onSubmit(), EmailLogin(), onSubmit(), LoginForm() (+72 more)

### Community 1 - "icons.tsx"
Cohesion: 0.10
Nodes (32): CartPage(), metadata, CheckoutPage(), metadata, CardArtSource, CartSkeleton(), CartView(), lineMeta() (+24 more)

### Community 2 - "user.dto.ts"
Cohesion: 0.30
Nodes (13): Tile, SignUpMethod, UserRole, UserSortOption, UserStatus, ListUsersQueryDto, UpdateUserInputDto, UserPageDto (+5 more)

### Community 3 - "order.repository.ts"
Cohesion: 0.14
Nodes (20): ORDER_LISTING_SELECT, ORDER_SELECT, OrderEventRow, OrderItemRow, OrderListing, OrderListingRow, OrderRow, toOrder() (+12 more)

### Community 4 - "Order and User Detail Views"
Cohesion: 0.07
Nodes (58): PackingSlip(), PackingSlipPage(), AdminOrderPage(), OrderDetail(), Rows(), Section(), AdminUserPage(), InfoList() (+50 more)

### Community 5 - "main-layout.tsx"
Cohesion: 0.09
Nodes (36): CardsPage(), Catalog(), CatalogShell(), CatalogSkeleton(), metadata, ShopLayout(), CardList(), ActiveFilterChips() (+28 more)

### Community 6 - "Dependencies and Lint Rules"
Cohesion: 0.07
Nodes (34): eslint, eslint-config-next, react-dom, tailwindcss, @tailwindcss/turbopack, @types/node, @types/react, @types/react-dom (+26 more)

### Community 7 - "order.controller.ts"
Cohesion: 0.12
Nodes (7): Customer Order Lookup (/orders via POST /api/orders/lookup), CACHE_TAGS, FAILURE_STATUS, orderController, parseOrderCode(), OrderActionResult, orderService

### Community 8 - "Card DTOs and Query Parsing"
Cohesion: 0.15
Nodes (21): isCardCondition(), isSortOption(), SortOption, isCardLanguage(), isProductType(), PricePoint, CardDetailDto, cheapest() (+13 more)

### Community 9 - "admin/orders/page.tsx"
Cohesion: 0.36
Nodes (7): AdminOrdersPage(), metadata, Orders(), OrderFilters(), OrderStatusTabs(), toUrlSearchParams(), OrderStatsDto

### Community 10 - "card.repository.ts"
Cohesion: 0.13
Nodes (27): CardCondition, GameCode, isGameCode(), CardFinish, CardLanguage, GradingCompany, ProductType, Card (+19 more)

### Community 11 - "Supabase Cloud Connection (configured, unused)"
Cohesion: 0.06
Nodes (39): Planned Supabase Clients (lib/supabase/client.ts and server.ts), app/ Layer (Next.js routing only), components/ (props-driven UI: ui/ and feature folders), constants/ (shared constants: games, card conditions, routes), controllers/ Layer (HTTP input validation), .env.local Supabase Variables (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY), hooks/ (Client Component state and API calls), lib/ (layer-agnostic utilities and lib/supabase) (+31 more)

### Community 12 - "Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến)"
Cohesion: 0.06
Nodes (57): name, services, volumes, web_next, web_node_modules, Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến), addresses table, Admin Panel Plan (products, CSV/Excel import, reference prices, orders/refunds, reports, staff roles, audit log) (+49 more)

### Community 13 - "OrderStatus"
Cohesion: 0.21
Nodes (18): PaymentMethodId, ShippingMethodId, OrderStatus, PaymentStatus, API_ROUTES, PlaceOrderInput, PlaceOrderResult, ListOrdersQueryDto (+10 more)

### Community 14 - "next"
Cohesion: 0.06
Nodes (59): Account UI: login, signup, forgot-password (Supabase Auth not wired), layouts/ (page frames: main-layout, admin-layout), next, nextConfig, AdminGroupLayout(), metadata, GET(), fail() (+51 more)

### Community 15 - "listing-picker.tsx"
Cohesion: 0.18
Nodes (17): generateMetadata(), CardItem(), ConditionSlot(), defaultListing(), ListingPicker(), handleAdd(), STOCK_CLASS, STOCK_TEXT (+9 more)

### Community 16 - "(shop)/page.tsx"
Cohesion: 0.18
Nodes (15): GameStrip(), Hero(), HomePage(), NewArrivals(), PriceWatch(), TRUST_ITEMS, TrustBand(), FeaturedSlab() (+7 more)

### Community 17 - "order.dto.ts"
Cohesion: 0.19
Nodes (20): isShippingMethodId(), isOrderSortOption(), isOrderStatus(), asRecord(), maskPhone(), OrderItemDto, ORDERS_PAGE_SIZE, parseListOrdersQuery() (+12 more)

### Community 18 - "card.service.ts"
Cohesion: 0.22
Nodes (8): CARD_CONDITION_LABELS, CARD_CONDITION_LEVELS, CARD_CONDITIONS, isHighRarity(), CardPageDto, cardRepository, featuredScore(), SORTERS

### Community 19 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 20 - "user.repository.ts"
Cohesion: 0.17
Nodes (13): SIGN_UP_METHODS, createAdminClient(), normalize(), matchesKeyword(), dbError(), displayName(), isSignUpMethod(), matchesKeyword() (+5 more)

### Community 21 - "order.service.ts"
Cohesion: 0.13
Nodes (13): MAX_ORDER_LINE_QUANTITY, OrderItemArtDto, OrderLookupDto, OrderPageDto, toOrderSummaryDto(), checkLines(), currentProfile, ensureStaff (+5 more)

### Community 22 - "Admin Order Actions"
Cohesion: 0.13
Nodes (16): Admin Order Detail and Packing Slip (/admin/orders/[code]), Block(), ConfirmWithReason(), Notice, OrderActions(), change(), run(), AdminOrderActions (+8 more)

### Community 23 - "constants/orders.ts"
Cohesion: 0.14
Nodes (17): PAYMENT_METHOD_SHORT_LABELS, PAYMENT_METHODS, SHIPPING_INSURANCE_RATE, SHIPPING_METHOD_LABELS, SHIPPING_METHODS, ORDER_CODE_PATTERN, ORDER_PARAMS, ORDER_PROGRESS (+9 more)

### Community 24 - "cards/[id]/page.tsx"
Cohesion: 0.25
Nodes (12): CardDetail(), CardDetailPage(), DetailSkeleton(), CardViewer(), SpecSheet(), GameDot(), GAME_CODES, GAME_COLORS (+4 more)

### Community 25 - "Compose Web Service Config"
Cohesion: 0.14
Nodes (14): context, dockerfile, SUPABASE_INTERNAL_URL, WATCH_POLL_INTERVAL_MS, WATCHPACK_POLLING, web, build, environment (+6 more)

### Community 28 - "card-art.tsx"
Cohesion: 0.24
Nodes (12): AccessoryShape(), AccessoryTile(), ArtShapes(), BackSide(), buildCircles(), CardArt(), CardArtProps, CardFace() (+4 more)

### Community 29 - "users/[id]/route.ts"
Cohesion: 0.26
Nodes (12): POST(), PATCH(), badRequest(), HTTP_STATUS, serverError(), toResponse(), isUserRole(), assertAdmin() (+4 more)

### Community 34 - "user-actions.tsx"
Cohesion: 0.17
Nodes (9): ROLE_HINTS, UserActions(), onSaveRole(), run(), AdminActionResult, AdminUserActions, adminUserActions, useAdminUserActions() (+1 more)

### Community 35 - "CardSummaryDto"
Cohesion: 0.22
Nodes (10): CardItemProps, CardListProps, COLUMNS, HeaderSearch(), SearchIcon(), SearchResult, useCardSearch(), useDebounce() (+2 more)

### Community 36 - "user.service.ts"
Cohesion: 0.20
Nodes (9): isoDate(), toUserDetailDto(), toUserSummaryDto(), collator, ensureStaff, NOT_FOUND, reload(), SORTERS (+1 more)

### Community 37 - "users/page.tsx"
Cohesion: 0.31
Nodes (9): AdminUsersPage(), metadata, Users(), UsersSkeleton(), UserFilters(), UserStats(), isUserSortOption(), isUserStatus() (+1 more)

### Community 38 - "constants/users.ts"
Cohesion: 0.36
Nodes (8): SIGN_UP_METHOD_LABELS, USER_PARAMS, USER_ROLE_LABELS, USER_ROLES, USER_SORT_LABELS, USER_SORT_OPTIONS, USER_STATUS_LABELS, USER_STATUSES

## Ambiguous Edges - Review These
- `Color and Font Palette (accent #FF6B1A; Silkscreen / JetBrains Mono / Be Vietnam Pro)` → `Geist Font via next/font (create-next-app boilerplate)`  [AMBIGUOUS]
  README.md · relation: conceptually_related_to

## Knowledge Gaps
- **9 isolated node(s):** `experimental.agentFeedback Workflow (anonymized Next.js feedback)`, `experimental.agentUpgrade Workflow (Next.js upgrade reminders)`, `Bundled Next.js Docs (node_modules/next/dist/docs/)`, `Card Detail Page (zoomable image, price history chart, other printings)`, `next.svg - Next.js Wordmark Logo` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 214 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `Auth Forms and Checkout`, `icons.tsx`, `user.dto.ts`, `Order and User Detail Views`, `main-layout.tsx`, `Dependencies and Lint Rules`, `order.controller.ts`, `admin/orders/page.tsx`, `card.repository.ts`, `Supabase Cloud Connection (configured, unused)`, `Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến)`, `listing-picker.tsx`, `(shop)/page.tsx`, `Admin Order Actions`, `constants/orders.ts`, `cards/[id]/page.tsx`, `card-art.tsx`, `users/[id]/route.ts`, `user-actions.tsx`, `CardSummaryDto`, `users/page.tsx`, `constants/users.ts`?**
  _High betweenness centrality (0.256) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `next` (e.g. with `Tech Stack Roles (Next.js App Router + Supabase, Vercel, Singapore region)` and `README: sell_card_web Developer Guide`) actually correct?**
  _`next` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `experimental.agentFeedback Workflow (anonymized Next.js feedback)`, `experimental.agentUpgrade Workflow (Next.js upgrade reminders)`, `Bundled Next.js Docs (node_modules/next/dist/docs/)` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Auth Forms and Checkout` be split into smaller, more focused modules?**
  _Cohesion score 0.061050875729774814 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Auth Forms and Checkout` to `icons.tsx`, `user-actions.tsx`, `CardSummaryDto`, `Order and User Detail Views`, `users/page.tsx`, `Dependencies and Lint Rules`, `main-layout.tsx`, `user.service.ts`, `admin/orders/page.tsx`, `card.repository.ts`, `OrderStatus`, `next`, `listing-picker.tsx`, `(shop)/page.tsx`, `order.service.ts`, `Admin Order Actions`, `cards/[id]/page.tsx`, `card-art.tsx`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **Should `icons.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09986504723346828 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Color and Font Palette (accent #FF6B1A; Silkscreen / JetBrains Mono / Be Vietnam Pro)` and `Geist Font via next/font (create-next-app boilerplate)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._