# Graph Report - sell_card  (2026-12-31)

## Corpus Check
- 209 files · ~107,516 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 4, .example 1, .ico 1)

## Summary
- 1303 nodes · 4412 edges · 62 communities (53 shown, 9 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 86 edges (avg confidence: 0.86)
- Token cost: 353,204 input · 0 output

## Graph Freshness
- Built from commit: `fd5abbe0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Auth Forms and Checkout
- icons.tsx
- user.service.ts
- order.repository.ts
- [code]/page.tsx
- catalog-filters.tsx
- Dependencies and Lint Rules
- order.controller.ts
- card.dto.ts
- Layered Architecture (app -> controllers -> services -> repositories -> database)
- cx
- Supabase Cloud Connection (configured, unused)
- Docker Dev Environment Design (Node 24 container + local Supabase CLI)
- session.ts
- routes.ts
- listing-editor.tsx
- product.service.ts
- order.dto.ts
- product-form.tsx
- TypeScript Config
- admin-products.ts
- order.service.ts
- Admin Order Actions
- checkout.ts
- product.repository.ts
- Compose Web Service Config
- AuthActions
- CLAUDE.md
- createAuthActions
- users/[id]/page.tsx
- Next.js and Vercel Logos
- File Icon Asset
- Globe Icon Asset
- Window Icon Asset
- product.controller.ts
- listing-picker.tsx
- next
- OrderStatus
- icons.tsx
- Tech Stack Roles (Next.js App Router + Supabase, Vercel, Singapore region)
- cards/page.tsx
- createFormat
- users/page.tsx
- confirm/route.ts
- (shop)/page.tsx
- README: sell_card_web Developer Guide
- Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến)
- useAdminMessages
- Planned Postgres Data Model
- cards/[id]/page.tsx
- [lang]/layout.tsx
- card.repository.ts
- i18n/config.ts
- types.ts
- Formatters
- site.ts
- createActions
- provider.tsx
- Product Catalog (core feature)
- @supabase/supabase-js
- useCatalogParams
- en/admin-provider.tsx

## God Nodes (most connected - your core abstractions)
1. `useMessages()` - 127 edges
2. `next` - 106 edges
3. `react` - 80 edges
4. `useAdminMessages()` - 70 edges
5. `ROUTES` - 64 edges
6. `cx()` - 53 edges
7. `getMessages` - 43 edges
8. `FormNotice()` - 31 edges
9. `CardArt()` - 28 edges
10. `getAdminMessages` - 27 edges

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

## Communities (62 total, 9 thin omitted)

### Community 0 - "Auth Forms and Checkout"
Cohesion: 0.06
Nodes (96): react, generateMetadata(), CartPage(), generateMetadata(), CheckoutPage(), generateMetadata(), ForgotPasswordPage(), generateMetadata() (+88 more)

### Community 1 - "icons.tsx"
Cohesion: 0.18
Nodes (18): CardArtSource, CartLineNotice(), CartView(), lineMeta(), lineProblem(), MinusIcon(), PlusIcon(), CartLine (+10 more)

### Community 2 - "user.service.ts"
Cohesion: 0.06
Nodes (52): UserActions(), onSaveRole(), run(), Tile, isUserRole(), isUserSortOption(), isUserStatus(), SIGN_UP_METHODS (+44 more)

### Community 3 - "order.repository.ts"
Cohesion: 0.12
Nodes (20): OrderItem, ORDER_LISTING_SELECT, ORDER_SELECT, OrderEventRow, OrderItemRow, OrderListing, OrderListingRow, OrderRow (+12 more)

### Community 4 - "[code]/page.tsx"
Cohesion: 0.15
Nodes (26): AdminOrderPage(), OrderDetail(), Rows(), Section(), CheckoutSuccessPage(), Confirmation(), generateMetadata(), OrderStatusBadge() (+18 more)

### Community 5 - "catalog-filters.tsx"
Cohesion: 0.20
Nodes (14): ActiveFilterChips(), Chip, hrefWithout(), CatalogToolbar(), CheckboxGroup(), FILTER_PARAMS, FilterFields(), PriceRange() (+6 more)

### Community 6 - "Dependencies and Lint Rules"
Cohesion: 0.06
Nodes (35): eslint, eslint-config-next, react-dom, tailwindcss, @tailwindcss/turbopack, @types/node, @types/react, @types/react-dom (+27 more)

### Community 7 - "order.controller.ts"
Cohesion: 0.12
Nodes (9): failure(), FAILURE_STATUS, orderController, serverError(), clientKey(), networkOf(), parseCartCheck(), parseOrderCode() (+1 more)

### Community 8 - "card.dto.ts"
Cohesion: 0.11
Nodes (30): facetLabel(), WORDS, isCardCondition(), isSortOption(), isGameCode(), isCardLanguage(), isHighRarity(), isProductType() (+22 more)

### Community 9 - "Layered Architecture (app -> controllers -> services -> repositories -> database)"
Cohesion: 0.40
Nodes (9): app/ Layer (Next.js routing only), components/ (props-driven UI: ui/ and feature folders), constants/ (shared constants: games, card conditions, routes), controllers/ Layer (HTTP input validation), hooks/ (Client Component state and API calls), lib/ (layer-agnostic utilities and lib/supabase), models/ and models/dto/ (DB types and I/O DTOs), repositories/ Layer (sole database access) (+1 more)

### Community 10 - "cx"
Cohesion: 0.17
Nodes (22): ProductTable(), AccessoryShape(), AccessoryTile(), ArtShapes(), BackSide(), buildCircles(), CardArt(), CardArtProps (+14 more)

### Community 11 - "Supabase Cloud Connection (configured, unused)"
Cohesion: 0.18
Nodes (17): Planned Supabase Clients (lib/supabase/client.ts and server.ts), .env.local Supabase Variables (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY), Supabase Cloud Connection (configured, unused), @supabase/ssr, createClient(), getSupabaseConfig(), getSupabaseServerUrl(), isSupabaseConfigured (+9 more)

### Community 12 - "Docker Dev Environment Design (Node 24 container + local Supabase CLI)"
Cohesion: 0.17
Nodes (14): name, services, volumes, web_next, web_node_modules, compose.yaml Plan (web service, code mount, node_modules/.next volumes, WATCHPACK_POLLING), Docker Dev Environment Design (Node 24 container + local Supabase CLI), Dockerfile.dev (Node 24 image running next dev -H 0.0.0.0) (+6 more)

### Community 13 - "session.ts"
Cohesion: 0.22
Nodes (16): POST(), PATCH(), HTTP_STATUS, serverError(), toResponse(), handleWrite(), assertAdmin(), assertStaff() (+8 more)

### Community 14 - "routes.ts"
Cohesion: 0.07
Nodes (44): layouts/ (page frames: main-layout, admin-layout), AdminGroupLayout(), metadata, ShopLayout(), AdminNav(), AdminNavFallback(), NavLinks(), AccountMenu() (+36 more)

### Community 15 - "listing-editor.tsx"
Cohesion: 0.17
Nodes (15): AddCondition(), onSubmit(), ListingEditor(), ListingRow(), onChangeStock(), onSavePrice(), Notice, STOCK_MODES (+7 more)

### Community 16 - "product.service.ts"
Cohesion: 0.09
Nodes (21): ProductSortOption, normalize(), AdminProductDetailDto, ListProductsQueryDto, matchesState(), ProductPageDto, toAdminProductDto(), toInventoryChangeDto() (+13 more)

### Community 17 - "order.dto.ts"
Cohesion: 0.12
Nodes (31): isCheckoutPaymentMethodId(), isShippingMethodId(), isOrderSortOption(), isOrderStatus(), ORDER_CODE_PATTERN, ORDER_PARAMS, ORDER_PROGRESS, ORDER_SORT_OPTIONS (+23 more)

### Community 18 - "product-form.tsx"
Cohesion: 0.12
Nodes (32): CARD_CONDITION_LABELS, CARD_CONDITIONS, CardCondition, SortOption, GameCode, CARD_FINISHES, CARD_LANGUAGES, CardFinish (+24 more)

### Community 19 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 20 - "admin-products.ts"
Cohesion: 0.14
Nodes (17): IMAGE_ACCEPT, INVENTORY_TYPES, isProductSortOption(), isProductState(), LOW_STOCK_THRESHOLD, MAX_PRICE_VND, MAX_STOCK_CHANGE, PRODUCT_PARAMS (+9 more)

### Community 21 - "order.service.ts"
Cohesion: 0.11
Nodes (19): CONFIRMED_NOTE, handedOverNote(), MAX_ORDER_LINE_QUANTITY, OrderItemArtDto, OrderLookupDto, OrderPageDto, OrderTrackingDto, OrderViewContext (+11 more)

### Community 22 - "Admin Order Actions"
Cohesion: 0.11
Nodes (18): Admin Order Detail and Packing Slip (/admin/orders/[code]), Block(), ConfirmWithReason(), Notice, OrderActions(), change(), run(), API_ROUTES (+10 more)

### Community 23 - "checkout.ts"
Cohesion: 0.28
Nodes (9): AccountOrdersPage(), generateMetadata(), MyOrders(), OrderRow(), PAYMENT_METHOD_IDS, PAYMENT_METHOD_SHORT_LABELS, SHIPPING_INSURANCE_RATE, SHIPPING_METHOD_LABELS (+1 more)

### Community 24 - "product.repository.ts"
Cohesion: 0.12
Nodes (18): InventoryType, createAdminClient(), CreateProductDto, ProductFormOptionsDto, UpdateSetDto, AdminProduct, CardSetOption, InventoryChange (+10 more)

### Community 25 - "Compose Web Service Config"
Cohesion: 0.14
Nodes (14): context, dockerfile, SUPABASE_INTERNAL_URL, WATCH_POLL_INTERVAL_MS, WATCHPACK_POLLING, web, build, environment (+6 more)

### Community 28 - "createAuthActions"
Cohesion: 0.23
Nodes (12): callbackUrl(), createAuthActions(), failed(), run(), currentNext(), goNext(), readSessionFromUrl(), runAction() (+4 more)

### Community 29 - "users/[id]/page.tsx"
Cohesion: 0.27
Nodes (14): AdminUserPage(), generateMetadata(), InfoList(), muted(), UserDetail(), OrderTable(), initials(), ROLE_TONES (+6 more)

### Community 34 - "product.controller.ts"
Cohesion: 0.14
Nodes (34): MAX_IMAGE_BYTES, isCardFinish(), isGradingCompany(), FAILURE_STATUS, imageTooLarge(), readImage(), ErrorText, ParseResult (+26 more)

### Community 35 - "listing-picker.tsx"
Cohesion: 0.21
Nodes (10): CardItem(), CardItemProps, ConditionSlot(), defaultListing(), ListingPicker(), STOCK_CLASS, ConditionMeter(), CARD_CONDITION_LEVELS (+2 more)

### Community 36 - "next"
Cohesion: 0.10
Nodes (5): next, nextConfig, instant, cardController, productController

### Community 37 - "OrderStatus"
Cohesion: 0.26
Nodes (16): PaymentMethodId, ShippingMethodId, OrderStatus, PaymentStatus, PlaceOrderInput, PlaceOrderResult, ListOrdersQueryDto, OrderBaseDto (+8 more)

### Community 38 - "icons.tsx"
Cohesion: 0.54
Nodes (7): TrustBand(), BoxIcon(), CameraIcon(), Icon(), IconProps, ReturnIcon(), ShieldIcon()

### Community 39 - "Tech Stack Roles (Next.js App Router + Supabase, Vercel, Singapore region)"
Cohesion: 0.28
Nodes (5): Admin Panel Plan (products, CSV/Excel import, reference prices, orders/refunds, reports, staff roles, audit log), listings table (sellable variant: condition, language, holo, price, stock), payments table, Tech Stack Roles (Next.js App Router + Supabase, Vercel, Singapore region), Admin Area (/admin): unprotected, actions not persisted

### Community 40 - "cards/page.tsx"
Cohesion: 0.26
Nodes (10): CardsPage(), Catalog(), CatalogShell(), CatalogSkeleton(), generateMetadata(), CardList(), CardListProps, COLUMNS (+2 more)

### Community 41 - "createFormat"
Cohesion: 0.21
Nodes (7): createFormat(), dayMonth(), monthName(), number(), MONTHS, vietnamParts(), vietnamTime

### Community 42 - "users/page.tsx"
Cohesion: 0.12
Nodes (31): generateMetadata(), PackingSlip(), PackingSlipPage(), generateMetadata(), AdminOrdersPage(), generateMetadata(), Orders(), AdminProductsPage() (+23 more)

### Community 43 - "confirm/route.ts"
Cohesion: 0.25
Nodes (13): GET(), fail(), EMAIL_OTP_TYPES, GET(), isEmailOtpType(), redirectTo(), POST(), AUTH_CALLBACK_ERRORS (+5 more)

### Community 44 - "(shop)/page.tsx"
Cohesion: 0.23
Nodes (14): DropBento(), GameStrip(), Hero(), HomePage(), NewArrivals(), PriceWatch(), HomeHero(), nowInSeconds() (+6 more)

### Community 45 - "README: sell_card_web Developer Guide"
Cohesion: 0.15
Nodes (11): addresses table, profiles table, User Accounts (email, phone OTP, Google, Facebook; orders, addresses, collection, loyalty), README: sell_card_web Developer Guide, Admin User Management (/admin/users, /admin/users/[id]), Account UI: login, signup, forgot-password (Supabase Auth not wired), Checkout and Order Success Flow (placeOrder -> /checkout/success), Customer Order Lookup (/orders via POST /api/orders/lookup) (+3 more)

### Community 46 - "Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến)"
Cohesion: 0.29
Nodes (11): Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến), Advanced Features (C2C marketplace, auctions, buylist, pack-opening livestream, authentication/grading service), Card Vault UI Mockup (claude.ai artifact), Color and Font Palette (accent #FF6B1A; Silkscreen / JetBrains Mono / Be Vietnam Pro), Next Steps Checklist (accent color, SQL schema, scaffold, merchant accounts, Bộ Công Thương registration), Payment Methods (COD, VietQR, VNPay, MoMo, ZaloPay), 3-Phase Roadmap (MVP in 1-3 months), Security and Legal (HTTPS, anti-bot drops, backups, Bộ Công Thương registration, trademark care) (+3 more)

### Community 47 - "useAdminMessages"
Cohesion: 0.15
Nodes (22): AdminNotFound(), AdminProductPage(), generateMetadata(), InventoryHistory(), ProductDetail(), AdminNewProductPage(), generateMetadata(), NewProduct() (+14 more)

### Community 48 - "Planned Postgres Data Model"
Cohesion: 0.27
Nodes (10): cards table (name, number, rarity, image), Planned Postgres Data Model, games table, graded_items table (one record per graded card: cert number, photos), order_items table, orders table, supabase/seed.sql (sample games, sets, cards, test accounts), sets table (+2 more)

### Community 49 - "cards/[id]/page.tsx"
Cohesion: 0.19
Nodes (11): CardDetail(), CardDetailPage(), DetailSkeleton(), generateMetadata(), shownSetName(), CardViewer(), niceStep(), PriceHistoryChart() (+3 more)

### Community 50 - "[lang]/layout.tsx"
Cohesion: 0.22
Nodes (8): beVietnam, generateMetadata(), jetbrainsMono, RootLayout(), silkscreen, viewport, MessagesProvider(), getLocale

### Community 51 - "card.repository.ts"
Cohesion: 0.19
Nodes (12): CACHE_TAGS, CatalogProductRow, fetchCatalogRows(), loadCards, matchesKeyword(), PublicClient, selectCatalogPage(), todayInVietnam() (+4 more)

### Community 52 - "i18n/config.ts"
Cohesion: 0.17
Nodes (11): AGENTS.md: Next.js Agent Instructions (generated by next dev), experimental.agentFeedback Workflow (anonymized Next.js feedback), experimental.agentUpgrade Workflow (Next.js upgrade reminders), Bundled Next.js Docs (node_modules/next/dist/docs/), DEFAULT_LOCALE, isLocale(), LOCALE_COOKIE, toLocale() (+3 more)

### Community 53 - "types.ts"
Cohesion: 0.38
Nodes (5): errors, ErrorMessages, admin, errors, shop

### Community 55 - "site.ts"
Cohesion: 0.31
Nodes (3): NotFound(), SITE, shop

### Community 57 - "provider.tsx"
Cohesion: 0.27
Nodes (7): Locale, Provider(), ADMIN, Providers, SHOP, MessagesContext, Provider()

### Community 58 - "Product Catalog (core feature)"
Cohesion: 0.25
Nodes (8): Card Conditions (NM, LP, MP, HP, Damaged) with per-condition price and stock, Card Detail Page (zoomable image, price history chart, other printings), Catalog Filters and Fuzzy Search (game, set, rarity, language, condition, price; typo-tolerant autocomplete), Graded Cards (PSA, BGS, CGC; grade, cert number, two-sided photos), Product Catalog (core feature), Product Types (singles, sealed, graded, accessories), Supabase Platform (Postgres, Auth, Storage, Realtime), In-memory Sample Catalog (repositories/sample-data, ~135 products)

### Community 59 - "@supabase/supabase-js"
Cohesion: 0.33
Nodes (6): @supabase/supabase-js, dependencies, next@16.5.1, react@19.3.1, @supabase/ssr@0.12.7, @supabase/supabase-js@2.120.0

### Community 61 - "en/admin-provider.tsx"
Cohesion: 0.47
Nodes (4): admin, Provider(), AdminMessagesContext, Provider()

## Ambiguous Edges - Review These
- `Geist Font via next/font (create-next-app boilerplate)` → `Color and Font Palette (accent #FF6B1A; Silkscreen / JetBrains Mono / Be Vietnam Pro)`  [AMBIGUOUS]
  README.md · relation: conceptually_related_to

## Knowledge Gaps
- **9 isolated node(s):** `next.svg - Next.js Wordmark Logo`, `vercel.svg - Vercel Triangle Logomark`, `file.svg - Document Icon (folded corner, text lines)`, `globe.svg - Globe Icon (world / website)`, `window.svg - Browser Window Icon (three control dots)` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 252 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `Auth Forms and Checkout`, `icons.tsx`, `user.service.ts`, `[code]/page.tsx`, `catalog-filters.tsx`, `Dependencies and Lint Rules`, `order.controller.ts`, `card.dto.ts`, `cx`, `Supabase Cloud Connection (configured, unused)`, `session.ts`, `routes.ts`, `listing-editor.tsx`, `order.dto.ts`, `product-form.tsx`, `admin-products.ts`, `Admin Order Actions`, `checkout.ts`, `users/[id]/page.tsx`, `product.controller.ts`, `listing-picker.tsx`, `Tech Stack Roles (Next.js App Router + Supabase, Vercel, Singapore region)`, `cards/page.tsx`, `users/page.tsx`, `confirm/route.ts`, `(shop)/page.tsx`, `README: sell_card_web Developer Guide`, `useAdminMessages`, `cards/[id]/page.tsx`, `[lang]/layout.tsx`, `card.repository.ts`, `i18n/config.ts`, `site.ts`, `provider.tsx`, `@supabase/supabase-js`?**
  _High betweenness centrality (0.222) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `next` (e.g. with `Tech Stack Roles (Next.js App Router + Supabase, Vercel, Singapore region)` and `README: sell_card_web Developer Guide`) actually correct?**
  _`next` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `next.svg - Next.js Wordmark Logo`, `vercel.svg - Vercel Triangle Logomark`, `file.svg - Document Icon (folded corner, text lines)` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Auth Forms and Checkout` be split into smaller, more focused modules?**
  _Cohesion score 0.05590135055783911 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Auth Forms and Checkout` to `icons.tsx`, `user.service.ts`, `[code]/page.tsx`, `catalog-filters.tsx`, `Dependencies and Lint Rules`, `cx`, `session.ts`, `routes.ts`, `listing-editor.tsx`, `product.service.ts`, `product-form.tsx`, `order.service.ts`, `Admin Order Actions`, `checkout.ts`, `users/[id]/page.tsx`, `listing-picker.tsx`, `OrderStatus`, `icons.tsx`, `cards/page.tsx`, `users/page.tsx`, `(shop)/page.tsx`, `useAdminMessages`, `cards/[id]/page.tsx`, `card.repository.ts`, `provider.tsx`, `@supabase/supabase-js`, `en/admin-provider.tsx`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Should `user.service.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06142410015649452 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Geist Font via next/font (create-next-app boilerplate)` and `Color and Font Palette (accent #FF6B1A; Silkscreen / JetBrains Mono / Be Vietnam Pro)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._