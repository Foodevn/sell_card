# Graph Report - sell_card  (2026-12-13)

## Corpus Check
- 139 files · ~52,083 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 4, .example 1, .ico 1)

## Summary
- 909 nodes · 2672 edges · 32 communities (26 shown, 6 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 96 edges (avg confidence: 0.86)
- Token cost: 353,204 input · 0 output

## Graph Freshness
- Built from commit: `4f42fd3d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Auth Forms and Checkout
- cx
- Admin User Management
- main-layout.tsx
- Order and User Detail Views
- Catalog Filters and Icons
- Dependencies and Lint Rules
- Sample Data Builders
- Card DTOs and Query Parsing
- admin/orders/page.tsx
- Card Domain Model Types
- Supabase Cloud Connection (configured, unused)
- Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến)
- order.dto.ts
- site.ts
- next
- products.ts
- admin-layout.tsx
- card.service.ts
- TypeScript Config
- app/layout.tsx
- Pokemon Sample Cards
- Admin Order Actions
- checkout-form.tsx
- MTG Sample Cards
- Compose Web Service Config
- Auth Action Stubs
- CLAUDE.md
- Next.js and Vercel Logos
- File Icon Asset
- Globe Icon Asset
- Window Icon Asset

## God Nodes (most connected - your core abstractions)
1. `next` - 62 edges
2. `react` - 47 edges
3. `cx()` - 43 edges
4. `ROUTES` - 40 edges
5. `formatVnd()` - 38 edges
6. `CardArt()` - 23 edges
7. `CardSummaryDto` - 20 edges
8. `OrderStatus` - 20 edges
9. `normalizePhone()` - 18 edges
10. `UserRole` - 17 edges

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

## Communities (32 total, 6 thin omitted)

### Community 0 - "Auth Forms and Checkout"
Cohesion: 0.08
Nodes (53): react, metadata, OrderLookupPage(), ForgotPasswordForm(), EmailLogin(), onSubmit(), LoginForm(), Method (+45 more)

### Community 1 - "cx"
Cohesion: 0.07
Nodes (49): generateMetadata(), CartPage(), metadata, CheckoutPage(), metadata, AccessoryShape(), AccessoryTile(), ArtShapes() (+41 more)

### Community 2 - "Admin User Management"
Cohesion: 0.06
Nodes (59): AdminUsersPage(), metadata, Users(), UsersSkeleton(), ROLE_HINTS, UserActions(), onSaveRole(), run() (+51 more)

### Community 3 - "main-layout.tsx"
Cohesion: 0.24
Nodes (13): ShopLayout(), AccountLink(), AdminLink(), CartButton(), MainNav(), MainNavFallback(), NavLinks(), SHORT_LABELS (+5 more)

### Community 4 - "Order and User Detail Views"
Cohesion: 0.09
Nodes (53): PackingSlip(), AdminOrderPage(), OrderDetail(), Rows(), Section(), AdminUserPage(), InfoList(), muted() (+45 more)

### Community 5 - "Catalog Filters and Icons"
Cohesion: 0.06
Nodes (63): CardDetail(), CardDetailPage(), DetailSkeleton(), CardsPage(), Catalog(), CatalogShell(), CatalogSkeleton(), metadata (+55 more)

### Community 6 - "Dependencies and Lint Rules"
Cohesion: 0.07
Nodes (35): eslint, eslint-config-next, react-dom, @supabase/supabase-js, tailwindcss, @tailwindcss/turbopack, @types/node, @types/react (+27 more)

### Community 7 - "Sample Data Builders"
Cohesion: 0.07
Nodes (42): GradingCompany, MORE, ORIGINAL, accessory(), AccessorySeed, card(), CardSeed, CONDITION_PRICE_RATIO (+34 more)

### Community 8 - "Card DTOs and Query Parsing"
Cohesion: 0.15
Nodes (21): isCardCondition(), isSortOption(), SortOption, isCardLanguage(), isProductType(), PricePoint, CardDetailDto, cheapest() (+13 more)

### Community 9 - "admin/orders/page.tsx"
Cohesion: 0.36
Nodes (7): AdminOrdersPage(), metadata, Orders(), OrderFilters(), OrderStatusTabs(), ORDER_PARAMS, toUrlSearchParams()

### Community 10 - "Card Domain Model Types"
Cohesion: 0.25
Nodes (15): CardCondition, GameCode, CardFinish, CardLanguage, ProductType, Card, CardArtPalette, Grade (+7 more)

### Community 11 - "Supabase Cloud Connection (configured, unused)"
Cohesion: 0.07
Nodes (41): name, services, volumes, web_next, web_node_modules, compose.yaml Plan (web service, code mount, node_modules/.next volumes, WATCHPACK_POLLING), Docker Dev Environment Design (Node 24 container + local Supabase CLI), Dockerfile.dev (Node 24 image running next dev -H 0.0.0.0) (+33 more)

### Community 12 - "Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến)"
Cohesion: 0.08
Nodes (41): Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến), addresses table, Admin Panel Plan (products, CSV/Excel import, reference prices, orders/refunds, reports, staff roles, audit log), Advanced Features (C2C marketplace, auctions, buylist, pack-opening livestream, authentication/grading service), Card Conditions (NM, LP, MP, HP, Damaged) with per-condition price and stock, Card Detail Page (zoomable image, price history chart, other printings), Card Vault UI Mockup (claude.ai artifact), cards table (name, number, rarity, image) (+33 more)

### Community 13 - "order.dto.ts"
Cohesion: 0.06
Nodes (64): Customer Order Lookup (/orders via POST /api/orders/lookup), isShippingMethodId(), PaymentMethodId, ShippingMethodId, isOrderSortOption(), isOrderStatus(), ORDER_CODE_PATTERN, ORDER_PROGRESS (+56 more)

### Community 14 - "site.ts"
Cohesion: 0.22
Nodes (10): Account UI: login, signup, forgot-password (Supabase Auth not wired), ForgotPasswordPage(), metadata, LoginPage(), metadata, metadata, SignupPage(), AuthShell() (+2 more)

### Community 15 - "next"
Cohesion: 0.27
Nodes (3): next, nextConfig, ROUTES

### Community 16 - "products.ts"
Cohesion: 0.23
Nodes (9): WORDS, CARD_FINISH_LABELS, CARD_FINISHES, CARD_LANGUAGE_LABELS, CARD_LANGUAGES, GRADING_COMPANIES, HIGH_RARITIES, PRODUCT_TYPE_LABELS (+1 more)

### Community 17 - "admin-layout.tsx"
Cohesion: 0.33
Nodes (8): layouts/ (page frames: main-layout, admin-layout), AdminGroupLayout(), metadata, AdminNav(), AdminNavFallback(), ITEMS, NavLinks(), AdminLayout()

### Community 18 - "card.service.ts"
Cohesion: 0.13
Nodes (12): CARD_CONDITION_LABELS, CARD_CONDITION_LEVELS, CARD_CONDITIONS, isHighRarity(), cardController, CardPageDto, CatalogFacetsDto, PriceMoverDto (+4 more)

### Community 19 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 20 - "app/layout.tsx"
Cohesion: 0.25
Nodes (5): beVietnam, jetbrainsMono, metadata, silkscreen, viewport

### Community 21 - "Pokemon Sample Cards"
Cohesion: 0.12
Nodes (16): [baseCharizard], BS, EVS, GRADED, MEW, ORIGINAL, PAF, PRE (+8 more)

### Community 22 - "Admin Order Actions"
Cohesion: 0.16
Nodes (12): Admin Order Detail and Packing Slip (/admin/orders/[code]), Block(), ConfirmWithReason(), Notice, OrderActions(), change(), run(), AdminOrderActions (+4 more)

### Community 23 - "checkout-form.tsx"
Cohesion: 0.23
Nodes (9): PackingSlipPage(), PrintButton(), FIELD_LABELS, FieldName, PAYMENT_METHOD_SHORT_LABELS, PAYMENT_METHODS, SHIPPING_INSURANCE_RATE, SHIPPING_METHOD_LABELS (+1 more)

### Community 24 - "MTG Sample Cards"
Cohesion: 0.10
Nodes (20): In-memory Sample Catalog (repositories/sample-data, ~135 products), ACCESSORY_CARDS, SAMPLE_CARDS, BLB, C21, DMU, GRADED, LTR (+12 more)

### Community 25 - "Compose Web Service Config"
Cohesion: 0.14
Nodes (14): context, dockerfile, SUPABASE_INTERNAL_URL, WATCH_POLL_INTERVAL_MS, WATCHPACK_POLLING, web, build, environment (+6 more)

## Ambiguous Edges - Review These
- `Color and Font Palette (accent #FF6B1A; Silkscreen / JetBrains Mono / Be Vietnam Pro)` → `Geist Font via next/font (create-next-app boilerplate)`  [AMBIGUOUS]
  README.md · relation: conceptually_related_to

## Knowledge Gaps
- **9 isolated node(s):** `Bundled Next.js Docs (node_modules/next/dist/docs/)`, `Card Detail Page (zoomable image, price history chart, other printings)`, `experimental.agentFeedback Workflow (anonymized Next.js feedback)`, `experimental.agentUpgrade Workflow (Next.js upgrade reminders)`, `next.svg - Next.js Wordmark Logo` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 240 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `Auth Forms and Checkout`, `cx`, `Admin User Management`, `main-layout.tsx`, `Order and User Detail Views`, `Catalog Filters and Icons`, `Dependencies and Lint Rules`, `admin/orders/page.tsx`, `Supabase Cloud Connection (configured, unused)`, `Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến)`, `order.dto.ts`, `site.ts`, `products.ts`, `admin-layout.tsx`, `card.service.ts`, `app/layout.tsx`, `Admin Order Actions`, `checkout-form.tsx`?**
  _High betweenness centrality (0.224) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `next` (e.g. with `Tech Stack Roles (Next.js App Router + Supabase, Vercel, Singapore region)` and `README: sell_card_web Developer Guide`) actually correct?**
  _`next` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Bundled Next.js Docs (node_modules/next/dist/docs/)`, `Card Detail Page (zoomable image, price history chart, other printings)`, `experimental.agentFeedback Workflow (anonymized Next.js feedback)` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Auth Forms and Checkout` be split into smaller, more focused modules?**
  _Cohesion score 0.07855855855855856 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Auth Forms and Checkout` to `cx`, `Admin User Management`, `main-layout.tsx`, `Order and User Detail Views`, `Catalog Filters and Icons`, `Dependencies and Lint Rules`, `admin/orders/page.tsx`, `order.dto.ts`, `site.ts`, `products.ts`, `admin-layout.tsx`, `Admin Order Actions`, `checkout-form.tsx`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **Should `cx` be split into smaller, more focused modules?**
  _Cohesion score 0.06597222222222222 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Color and Font Palette (accent #FF6B1A; Silkscreen / JetBrains Mono / Be Vietnam Pro)` and `Geist Font via next/font (create-next-app boilerplate)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._