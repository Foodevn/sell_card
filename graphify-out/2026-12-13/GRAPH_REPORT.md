# Graph Report - sell_card  (2026-12-13)

## Corpus Check
- 139 files · ~52,083 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 4, .example 1, .ico 1)

## Summary
- 907 nodes · 2671 edges · 34 communities (28 shown, 6 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 96 edges (avg confidence: 0.86)
- Token cost: 353,204 input · 0 output

## Graph Freshness
- Built from commit: `4f42fd3d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Auth Forms and Checkout
- Card Display and Homepage
- Admin User Management
- App Shell and Route Pages
- Order and User Detail Views
- Catalog Filters and Icons
- Dependencies and Lint Rules
- Sample Data Builders
- Card DTOs and Query Parsing
- Admin Orders List and Status
- Card Domain Model Types
- Supabase Client and Session
- Shop Business Spec
- Order DTOs and Service
- Card Repository and Yu-Gi-Oh Data
- Shopping Cart State
- Docker Dev Environment
- Planned Database Schema
- Layered Architecture and Cards API
- TypeScript Config
- Order Model and Repository
- Pokemon Sample Cards
- Admin Order Actions
- Sample Orders Data
- MTG Sample Cards
- Compose Web Service Config
- Auth Action Stubs
- README and Checkout Flow
- Order Lookup API
- Next.js Agent Instructions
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
- `Geist Font via next/font (create-next-app boilerplate)` --conceptually_related_to--> `Color and Font Palette (accent #FF6B1A; Silkscreen / JetBrains Mono / Be Vietnam Pro)`  [AMBIGUOUS]
  README.md → docs/spec.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Planned SQL file: tables, RLS policies, stock-decrement function** — docs_spec_data_model, docs_spec_rls_all_tables, docs_spec_oversell_prevention [EXTRACTED 1.00]
- **Supabase SSR session integration modules (shared fixed cookie)** — sell_card_web_src_lib_supabase_config, sell_card_web_src_lib_supabase_client, sell_card_web_src_lib_supabase_server, sell_card_web_src_lib_supabase_proxy, sell_card_web_src_proxy [EXTRACTED 1.00]
- **Client hooks stubbed until backend is wired (report 'not connected', no fake success)** — sell_card_web_src_hooks_use_auth, sell_card_web_src_hooks_use_orders, sell_card_web_src_hooks_use_admin_order_actions, sell_card_web_src_hooks_use_admin_user_actions [INFERRED 0.85]
- **create-next-app Default Public Assets** — sell_card_web_public_file, sell_card_web_public_globe, sell_card_web_public_next, sell_card_web_public_vercel, sell_card_web_public_window [INFERRED 0.85]
- **Muted-Gray 16x16 Glyph Icon Set** — sell_card_web_public_file, sell_card_web_public_globe, sell_card_web_public_window [INFERRED 0.95]

## Communities (34 total, 6 thin omitted)

### Community 0 - "Auth Forms and Checkout"
Cohesion: 0.07
Nodes (58): react, CheckoutPage(), metadata, metadata, OrderLookupPage(), ForgotPasswordForm(), EmailLogin(), onSubmit() (+50 more)

### Community 1 - "Card Display and Homepage"
Cohesion: 0.06
Nodes (61): CardDetail(), CardDetailPage(), DetailSkeleton(), generateMetadata(), DropBento(), GameStrip(), Hero(), HomePage() (+53 more)

### Community 2 - "Admin User Management"
Cohesion: 0.06
Nodes (60): Admin User Management (/admin/users, /admin/users/[id]), AdminUsersPage(), metadata, Users(), UsersSkeleton(), ROLE_HINTS, UserActions(), onSaveRole() (+52 more)

### Community 3 - "App Shell and Route Pages"
Cohesion: 0.06
Nodes (44): Admin Area (/admin): unprotected, actions not persisted, Account UI: login, signup, forgot-password (Supabase Auth not wired), next, nextConfig, AdminGroupLayout(), metadata, beVietnam, jetbrainsMono (+36 more)

### Community 4 - "Order and User Detail Views"
Cohesion: 0.09
Nodes (51): Admin Order Detail and Packing Slip (/admin/orders/[code]), PackingSlip(), PackingSlipPage(), AdminOrderPage(), OrderDetail(), Rows(), Section(), AdminUserPage() (+43 more)

### Community 5 - "Catalog Filters and Icons"
Cohesion: 0.09
Nodes (39): CardsPage(), Catalog(), CatalogShell(), CatalogSkeleton(), metadata, ActiveFilterChips(), Chip, hrefWithout() (+31 more)

### Community 6 - "Dependencies and Lint Rules"
Cohesion: 0.07
Nodes (35): eslint, eslint-config-next, react-dom, @supabase/supabase-js, tailwindcss, @tailwindcss/turbopack, @types/node, @types/react (+27 more)

### Community 7 - "Sample Data Builders"
Cohesion: 0.09
Nodes (32): CARD_CONDITIONS, ACCESSORY_CARDS, MORE, ORIGINAL, accessory(), AccessorySeed, card(), CardSeed (+24 more)

### Community 8 - "Card DTOs and Query Parsing"
Cohesion: 0.10
Nodes (31): isCardCondition(), isSortOption(), GAME_CODES, isGameCode(), CARD_FINISH_LABELS, CARD_FINISHES, CARD_LANGUAGE_LABELS, CARD_LANGUAGES (+23 more)

### Community 9 - "Admin Orders List and Status"
Cohesion: 0.13
Nodes (22): AdminOrdersPage(), metadata, Orders(), OrderFilters(), OrderStatusTabs(), isShippingMethodId(), isOrderSortOption(), isOrderStatus() (+14 more)

### Community 10 - "Card Domain Model Types"
Cohesion: 0.17
Nodes (21): CardItemProps, CardListProps, CARD_CONDITION_LABELS, CARD_CONDITION_LEVELS, CardCondition, GameCode, CardFinish, CardLanguage (+13 more)

### Community 11 - "Supabase Client and Session"
Cohesion: 0.21
Nodes (13): Planned Supabase Clients (lib/supabase/client.ts and server.ts), Supabase Cloud Connection (configured, unused), @supabase/ssr, Bundled Next.js Docs (node_modules/next/dist/docs/), createClient(), getSupabaseConfig(), getSupabaseServerUrl(), isSupabaseConfigured (+5 more)

### Community 12 - "Shop Business Spec"
Cohesion: 0.18
Nodes (16): Spec: Online Trading Card Shop Plan (Kế hoạch web bán thẻ bài trực tuyến), Admin Panel Plan (products, CSV/Excel import, reference prices, orders/refunds, reports, staff roles, audit log), Advanced Features (C2C marketplace, auctions, buylist, pack-opening livestream, authentication/grading service), Card Conditions (NM, LP, MP, HP, Damaged) with per-condition price and stock, Card Vault UI Mockup (claude.ai artifact), Color and Font Palette (accent #FF6B1A; Silkscreen / JetBrains Mono / Be Vietnam Pro), listings table (sellable variant: condition, language, holo, price, stock), Next Steps Checklist (accent color, SQL schema, scaffold, merchant accounts, Bộ Công Thương registration) (+8 more)

### Community 13 - "Order DTOs and Service"
Cohesion: 0.18
Nodes (18): OrderSortOption, ListOrdersQueryDto, maskPhone(), OrderDetailDto, OrderItemArtDto, OrderItemDto, OrderLookupDto, OrderPageDto (+10 more)

### Community 14 - "Card Repository and Yu-Gi-Oh Data"
Cohesion: 0.12
Nodes (16): In-memory Sample Catalog (repositories/sample-data, ~135 products), cardRepository, matchesKeyword(), withinOneEdit(), SAMPLE_CARDS, GRADED, LOB, MACR (+8 more)

### Community 15 - "Shopping Cart State"
Cohesion: 0.17
Nodes (17): CartPage(), metadata, CardArtSource, CartSkeleton(), CartView(), lineMeta(), MinusIcon(), PlusIcon() (+9 more)

### Community 16 - "Docker Dev Environment"
Cohesion: 0.15
Nodes (16): name, services, volumes, web_next, web_node_modules, compose.yaml Plan (web service, code mount, node_modules/.next volumes, WATCHPACK_POLLING), Docker Dev Environment Design (Node 24 container + local Supabase CLI), Dockerfile.dev (Node 24 image running next dev -H 0.0.0.0) (+8 more)

### Community 17 - "Planned Database Schema"
Cohesion: 0.15
Nodes (18): addresses table, Card Detail Page (zoomable image, price history chart, other printings), cards table (name, number, rarity, image), Catalog Filters and Fuzzy Search (game, set, rarity, language, condition, price; typo-tolerant autocomplete), Planned Postgres Data Model, games table, Graded Cards (PSA, BGS, CGC; grade, cert number, two-sided photos), graded_items table (one record per graded card: cert number, photos) (+10 more)

### Community 18 - "Layered Architecture and Cards API"
Cohesion: 0.19
Nodes (12): app/ Layer (Next.js routing only), components/ (props-driven UI: ui/ and feature folders), constants/ (shared constants: games, card conditions, routes), controllers/ Layer (HTTP input validation), hooks/ (Client Component state and API calls), layouts/ (page frames: main-layout, admin-layout), lib/ (layer-agnostic utilities and lib/supabase), models/ and models/dto/ (DB types and I/O DTOs) (+4 more)

### Community 19 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 20 - "Order Model and Repository"
Cohesion: 0.26
Nodes (15): PaymentMethodId, ShippingMethodId, OrderStatus, PaymentStatus, orderActions, PlaceOrderInput, PlaceOrderResult, OrderBaseDto (+7 more)

### Community 21 - "Pokemon Sample Cards"
Cohesion: 0.11
Nodes (17): [baseCharizard], BS, EVS, GRADED, MEW, ORIGINAL, PAF, POKEMON_CARDS (+9 more)

### Community 22 - "Admin Order Actions"
Cohesion: 0.17
Nodes (11): Block(), ConfirmWithReason(), Notice, OrderActions(), change(), run(), AdminOrderActions, adminOrderActions (+3 more)

### Community 23 - "Sample Orders Data"
Cohesion: 0.17
Nodes (13): SHIPPING_INSURANCE_RATE, ADDRESSES, buildOrder(), eventsOf(), Guest, ItemRef, orderItem(), paymentStatusOf() (+5 more)

### Community 24 - "MTG Sample Cards"
Cohesion: 0.13
Nodes (14): BLB, C21, DMU, GRADED, LTR, M10, MH2, MH3 (+6 more)

### Community 25 - "Compose Web Service Config"
Cohesion: 0.14
Nodes (14): context, dockerfile, SUPABASE_INTERNAL_URL, WATCH_POLL_INTERVAL_MS, WATCHPACK_POLLING, web, build, environment (+6 more)

### Community 27 - "README and Checkout Flow"
Cohesion: 0.33
Nodes (5): README: sell_card_web Developer Guide, Checkout and Order Success Flow (placeOrder -> /checkout/success), Geist Font via next/font (create-next-app boilerplate), Deploy on Vercel, OrderActions

### Community 29 - "Next.js Agent Instructions"
Cohesion: 0.67
Nodes (3): AGENTS.md: Next.js Agent Instructions (generated by next dev), experimental.agentFeedback Workflow (anonymized Next.js feedback), experimental.agentUpgrade Workflow (Next.js upgrade reminders)

## Ambiguous Edges - Review These
- `Color and Font Palette (accent #FF6B1A; Silkscreen / JetBrains Mono / Be Vietnam Pro)` → `Geist Font via next/font (create-next-app boilerplate)`  [AMBIGUOUS]
  README.md · relation: conceptually_related_to

## Knowledge Gaps
- **9 isolated node(s):** `Bundled Next.js Docs (node_modules/next/dist/docs/)`, `Card Detail Page (zoomable image, price history chart, other printings)`, `experimental.agentFeedback Workflow (anonymized Next.js feedback)`, `experimental.agentUpgrade Workflow (Next.js upgrade reminders)`, `next.svg - Next.js Wordmark Logo` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 238 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `App Shell and Route Pages` to `Auth Forms and Checkout`, `Card Display and Homepage`, `Admin User Management`, `Order and User Detail Views`, `Catalog Filters and Icons`, `Dependencies and Lint Rules`, `Admin Orders List and Status`, `Supabase Client and Session`, `Shop Business Spec`, `Shopping Cart State`, `Layered Architecture and Cards API`, `Admin Order Actions`, `README and Checkout Flow`, `Order Lookup API`?**
  _High betweenness centrality (0.225) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `next` (e.g. with `Tech Stack Roles (Next.js App Router + Supabase, Vercel, Singapore region)` and `README: sell_card_web Developer Guide`) actually correct?**
  _`next` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Bundled Next.js Docs (node_modules/next/dist/docs/)`, `Card Detail Page (zoomable image, price history chart, other printings)`, `experimental.agentFeedback Workflow (anonymized Next.js feedback)` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Auth Forms and Checkout` be split into smaller, more focused modules?**
  _Cohesion score 0.07405230678812812 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Auth Forms and Checkout` to `Card Display and Homepage`, `Admin User Management`, `App Shell and Route Pages`, `Order and User Detail Views`, `Catalog Filters and Icons`, `Dependencies and Lint Rules`, `Admin Orders List and Status`, `Shopping Cart State`, `Admin Order Actions`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **Should `Card Display and Homepage` be split into smaller, more focused modules?**
  _Cohesion score 0.058115025594700394 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Color and Font Palette (accent #FF6B1A; Silkscreen / JetBrains Mono / Be Vietnam Pro)` and `Geist Font via next/font (create-next-app boilerplate)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._