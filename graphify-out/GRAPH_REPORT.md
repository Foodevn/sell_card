# Graph Report - sell_card  (2026-12-28)

## Corpus Check
- 182 files · ~91,324 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 4, .example 1, .ico 1)

## Summary
- 1163 nodes · 3678 edges · 45 communities (37 shown, 8 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 100 edges (avg confidence: 0.86)
- Token cost: 353,204 input · 0 output

## Graph Freshness
- Built from commit: `b9ee1592`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Auth Forms and Checkout
- icons.tsx
- user.service.ts
- order.repository.ts
- [code]/page.tsx
- main-layout.tsx
- Dependencies and Lint Rules
- order.controller.ts
- card.dto.ts
- Layered Architecture (app -> controllers -> services -> repositories -> database)
- format.ts
- Supabase Cloud Connection (configured, unused)
- Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến)
- session.ts
- main-layout.tsx
- listing-editor.tsx
- product.repository.ts
- order.dto.ts
- card.repository.ts
- TypeScript Config
- product.service.ts
- order.service.ts
- Admin Order Actions
- constants/orders.ts
- product-form.tsx
- Compose Web Service Config
- AuthActions
- CLAUDE.md
- users.ts
- next
- Next.js and Vercel Logos
- File Icon Asset
- Globe Icon Asset
- Window Icon Asset
- product.controller.ts
- checkout.ts
- next
- admin/orders/page.tsx
- icons.tsx
- admin-layout.tsx
- users/[id]/page.tsx
- user.repository.ts
- users/page.tsx
- useCatalogParams
- AdminUserActions

## God Nodes (most connected - your core abstractions)
1. `next` - 97 edges
2. `react` - 66 edges
3. `ROUTES` - 63 edges
4. `cx()` - 51 edges
5. `formatVnd()` - 49 edges
6. `FormNotice()` - 29 edges
7. `CardArt()` - 27 edges
8. `CardCondition` - 23 edges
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

## Communities (45 total, 8 thin omitted)

### Community 0 - "Auth Forms and Checkout"
Cohesion: 0.05
Nodes (93): Account UI: login, signup, forgot-password (Supabase Auth not wired), react, ForgotPasswordPage(), metadata, LoginPage(), metadata, metadata, OrderLookupPage() (+85 more)

### Community 1 - "icons.tsx"
Cohesion: 0.12
Nodes (23): Checkout and Order Success Flow (placeOrder -> /checkout/success), CartPage(), metadata, CheckoutPage(), metadata, CardArtSource, CartSkeleton(), CartView() (+15 more)

### Community 2 - "user.service.ts"
Cohesion: 0.16
Nodes (22): Tile, SignUpMethod, UserRole, UserSortOption, UserStatus, isoDate(), ListUsersQueryDto, toUserDetailDto() (+14 more)

### Community 3 - "order.repository.ts"
Cohesion: 0.11
Nodes (34): PaymentMethodId, ShippingMethodId, OrderStatus, PaymentStatus, PlaceOrderInput, ListOrdersQueryDto, OrderBaseDto, OrderDetailDto (+26 more)

### Community 4 - "[code]/page.tsx"
Cohesion: 0.16
Nodes (26): AdminOrderPage(), OrderDetail(), Rows(), Section(), AccountOrdersPage(), metadata, MyOrders(), OrderRow() (+18 more)

### Community 5 - "main-layout.tsx"
Cohesion: 0.14
Nodes (23): CardsPage(), Catalog(), CatalogShell(), CatalogSkeleton(), metadata, ActiveFilterChips(), Chip, hrefWithout() (+15 more)

### Community 6 - "Dependencies and Lint Rules"
Cohesion: 0.07
Nodes (34): eslint, eslint-config-next, react-dom, tailwindcss, @tailwindcss/turbopack, @types/node, @types/react, @types/react-dom (+26 more)

### Community 7 - "order.controller.ts"
Cohesion: 0.13
Nodes (7): FAILURE_STATUS, orderController, clientKey(), networkOf(), parseOrderCode(), parsePaymentChange(), OrderActionResult

### Community 8 - "card.dto.ts"
Cohesion: 0.13
Nodes (34): CardCondition, isCardCondition(), isSortOption(), SortOption, GameCode, CardFinish, CardLanguage, isCardLanguage() (+26 more)

### Community 9 - "Layered Architecture (app -> controllers -> services -> repositories -> database)"
Cohesion: 0.12
Nodes (16): app/ Layer (Next.js routing only), components/ (props-driven UI: ui/ and feature folders), constants/ (shared constants: games, card conditions, routes), controllers/ Layer (HTTP input validation), hooks/ (Client Component state and API calls), lib/ (layer-agnostic utilities and lib/supabase), models/ and models/dto/ (DB types and I/O DTOs), repositories/ Layer (sole database access) (+8 more)

### Community 10 - "format.ts"
Cohesion: 0.06
Nodes (75): AdminProductPage(), InventoryHistory(), ProductDetail(), CardDetail(), CardDetailPage(), DetailSkeleton(), generateMetadata(), DropBento() (+67 more)

### Community 11 - "Supabase Cloud Connection (configured, unused)"
Cohesion: 0.08
Nodes (43): Planned Supabase Clients (lib/supabase/client.ts and server.ts), .env.local Supabase Variables (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY), Supabase Cloud Connection (configured, unused), @supabase/ssr, @supabase/supabase-js, AGENTS.md: Next.js Agent Instructions (generated by next dev), experimental.agentFeedback Workflow (anonymized Next.js feedback), experimental.agentUpgrade Workflow (Next.js upgrade reminders) (+35 more)

### Community 12 - "Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến)"
Cohesion: 0.06
Nodes (56): name, services, volumes, web_next, web_node_modules, Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến), addresses table, Admin Panel Plan (products, CSV/Excel import, reference prices, orders/refunds, reports, staff roles, audit log) (+48 more)

### Community 13 - "session.ts"
Cohesion: 0.22
Nodes (16): POST(), PATCH(), badRequest(), HTTP_STATUS, serverError(), toResponse(), assertAdmin(), assertStaff() (+8 more)

### Community 14 - "main-layout.tsx"
Cohesion: 0.21
Nodes (15): ShopLayout(), AccountMenu(), AccountLink(), GuestAccountLink(), AdminLink(), CartButton(), MainNav(), MainNavFallback() (+7 more)

### Community 15 - "listing-editor.tsx"
Cohesion: 0.13
Nodes (20): AdminNewProductPage(), metadata, NewProduct(), AddCondition(), onSubmit(), ListingRow(), onChangeStock(), onSavePrice() (+12 more)

### Community 16 - "product.repository.ts"
Cohesion: 0.11
Nodes (20): InventoryType, StockChangeType, adminProductActions, CreateProductDto, ProductFormOptionsDto, ProductInfoDto, SaveListingDto, StockChangeDto (+12 more)

### Community 17 - "order.dto.ts"
Cohesion: 0.16
Nodes (22): isShippingMethodId(), isOrderSortOption(), isOrderStatus(), ORDER_CODE_PATTERN, asRecord(), maskPhone(), MAX_ORDER_LINE_QUANTITY, OrderItemDto (+14 more)

### Community 18 - "card.repository.ts"
Cohesion: 0.16
Nodes (16): CACHE_TAGS, CatalogProductRow, fetchCatalogRows(), loadCards, matchesKeyword(), PublicClient, selectCatalogPage(), todayInVietnam() (+8 more)

### Community 19 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 20 - "product.service.ts"
Cohesion: 0.06
Nodes (37): IMAGE_ACCEPT, INVENTORY_TYPE_LABELS, LOW_STOCK_THRESHOLD, MAX_IMAGE_BYTES, MAX_PRICE_VND, MAX_STOCK_CHANGE, PRODUCT_PARAMS, PRODUCT_SORT_LABELS (+29 more)

### Community 21 - "order.service.ts"
Cohesion: 0.12
Nodes (14): OrderSortOption, OrderItemArtDto, OrderPageDto, OrderStatsDto, OrderTrackingDto, toOrderSummaryDto(), orderRepository, checkLines() (+6 more)

### Community 22 - "Admin Order Actions"
Cohesion: 0.13
Nodes (16): Admin Order Detail and Packing Slip (/admin/orders/[code]), Block(), ConfirmWithReason(), Notice, OrderActions(), change(), run(), AdminOrderActions (+8 more)

### Community 23 - "constants/orders.ts"
Cohesion: 0.29
Nodes (8): ORDER_PARAMS, ORDER_PROGRESS, ORDER_PROGRESS_LABELS, ORDER_STATUS_LABELS, ORDER_STATUSES, OrderProgressStep, PAYMENT_STATUSES, OrderEventDto

### Community 24 - "product-form.tsx"
Cohesion: 0.16
Nodes (19): CARD_CONDITION_LABELS, CARD_CONDITIONS, GAME_CODES, GAME_LABELS, CARD_FINISH_LABELS, CARD_FINISHES, CARD_LANGUAGE_LABELS, CARD_LANGUAGES (+11 more)

### Community 25 - "Compose Web Service Config"
Cohesion: 0.14
Nodes (14): context, dockerfile, SUPABASE_INTERNAL_URL, WATCH_POLL_INTERVAL_MS, WATCHPACK_POLLING, web, build, environment (+6 more)

### Community 28 - "users.ts"
Cohesion: 0.17
Nodes (15): ROLE_HINTS, UserActions(), onSaveRole(), run(), API_ROUTES, USER_PARAMS, USER_ROLE_LABELS, USER_ROLES (+7 more)

### Community 29 - "next"
Cohesion: 0.24
Nodes (3): next, nextConfig, ROUTES

### Community 34 - "product.controller.ts"
Cohesion: 0.18
Nodes (27): isProductSortOption(), isProductState(), isGameCode(), isCardFinish(), isGradingCompany(), isProductType(), AdminListingDto, asRecord() (+19 more)

### Community 35 - "checkout.ts"
Cohesion: 0.16
Nodes (13): PackingSlip(), PackingSlipPage(), PrintButton(), CHECKOUT_PAYMENT_METHOD_IDS, CHECKOUT_PAYMENT_METHODS, isCheckoutPaymentMethodId(), PAYMENT_METHOD_SHORT_LABELS, SHIPPING_INSURANCE_RATE (+5 more)

### Community 36 - "next"
Cohesion: 0.12
Nodes (7): badRequest(), FAILURE_STATUS, handleWrite(), productController, ParseResult, parseProductActive(), ProductActionResult

### Community 37 - "admin/orders/page.tsx"
Cohesion: 0.19
Nodes (16): AdminOrdersPage(), metadata, Orders(), AdminProductsPage(), metadata, Products(), OrderFilters(), OrderStatusTabs() (+8 more)

### Community 38 - "icons.tsx"
Cohesion: 0.20
Nodes (14): HeaderSearch(), BoxIcon(), CameraIcon(), CartIcon(), DashboardIcon(), FilterIcon(), Icon(), IconProps (+6 more)

### Community 39 - "admin-layout.tsx"
Cohesion: 0.20
Nodes (15): layouts/ (page frames: main-layout, admin-layout), AdminGroupLayout(), metadata, AdminNav(), AdminNavFallback(), ITEMS, NavLinks(), AdminFrame() (+7 more)

### Community 40 - "users/[id]/page.tsx"
Cohesion: 0.25
Nodes (15): AdminUserPage(), InfoList(), muted(), UserDetail(), OrderTable(), initials(), ROLE_TONES, RoleBadge() (+7 more)

### Community 41 - "user.repository.ts"
Cohesion: 0.23
Nodes (9): SIGN_UP_METHODS, dbError(), displayName(), isSignUpMethod(), PasswordResetEmailResult, selectUsers(), toUser(), UserOverviewRow (+1 more)

### Community 42 - "users/page.tsx"
Cohesion: 0.27
Nodes (10): AdminUsersPage(), metadata, Users(), UsersSkeleton(), UserFilters(), UserStats(), isUserRole(), isUserSortOption() (+2 more)

## Ambiguous Edges - Review These
- `Color and Font Palette (accent #FF6B1A; Silkscreen / JetBrains Mono / Be Vietnam Pro)` → `Geist Font via next/font (create-next-app boilerplate)`  [AMBIGUOUS]
  README.md · relation: conceptually_related_to

## Knowledge Gaps
- **9 isolated node(s):** `experimental.agentFeedback Workflow (anonymized Next.js feedback)`, `experimental.agentUpgrade Workflow (Next.js upgrade reminders)`, `Bundled Next.js Docs (node_modules/next/dist/docs/)`, `Card Detail Page (zoomable image, price history chart, other printings)`, `next.svg - Next.js Wordmark Logo` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 252 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `Auth Forms and Checkout`, `icons.tsx`, `user.service.ts`, `[code]/page.tsx`, `main-layout.tsx`, `Dependencies and Lint Rules`, `order.controller.ts`, `Layered Architecture (app -> controllers -> services -> repositories -> database)`, `format.ts`, `Supabase Cloud Connection (configured, unused)`, `Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến)`, `session.ts`, `main-layout.tsx`, `listing-editor.tsx`, `card.repository.ts`, `product.service.ts`, `Admin Order Actions`, `constants/orders.ts`, `product-form.tsx`, `users.ts`, `checkout.ts`, `next`, `admin/orders/page.tsx`, `icons.tsx`, `admin-layout.tsx`, `users/[id]/page.tsx`, `users/page.tsx`?**
  _High betweenness centrality (0.243) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `next` (e.g. with `Tech Stack Roles (Next.js App Router + Supabase, Vercel, Singapore region)` and `README: sell_card_web Developer Guide`) actually correct?**
  _`next` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `experimental.agentFeedback Workflow (anonymized Next.js feedback)`, `experimental.agentUpgrade Workflow (Next.js upgrade reminders)`, `Bundled Next.js Docs (node_modules/next/dist/docs/)` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Auth Forms and Checkout` be split into smaller, more focused modules?**
  _Cohesion score 0.05002422480620155 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Auth Forms and Checkout` to `icons.tsx`, `user.service.ts`, `[code]/page.tsx`, `main-layout.tsx`, `Dependencies and Lint Rules`, `format.ts`, `Supabase Cloud Connection (configured, unused)`, `main-layout.tsx`, `listing-editor.tsx`, `card.repository.ts`, `product.service.ts`, `order.service.ts`, `Admin Order Actions`, `product-form.tsx`, `users.ts`, `checkout.ts`, `admin/orders/page.tsx`, `icons.tsx`, `admin-layout.tsx`, `users/[id]/page.tsx`, `users/page.tsx`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **Should `icons.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11724137931034483 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Color and Font Palette (accent #FF6B1A; Silkscreen / JetBrains Mono / Be Vietnam Pro)` and `Geist Font via next/font (create-next-app boilerplate)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._