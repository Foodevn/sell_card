# Kế hoạch thiết kế ứng dụng web bán thẻ bài

Tài liệu này biến file `Kế hoạch web bán thẻ bài trực tuyến.md` thành thiết kế cụ thể để bắt tay vào code: kiến trúc, cấu trúc thư mục, danh sách trang, cơ sở dữ liệu, luồng mua hàng, hệ thống giao diện và kế hoạch làm MVP theo từng sprint.

> Bảng lộ trình 3 giai đoạn trong tài liệu gốc là nội dung nhúng nên không đọc được trong file `.md`. Cách chia giai đoạn ở mục 9 dựa trên câu "MVP tập trung vào việc bán được hàng; các tính năng giữ chân khách và mở rộng mô hình chỉ làm khi web đã chạy ổn". Nếu bảng gốc chia khác thì sửa lại mục 9 cho khớp.

---

## 1. Phạm vi MVP (1–3 tháng)

MVP chỉ cần làm được một việc: **khách tìm được thẻ, đặt mua và trả tiền; shop quản lý được hàng và đơn.**

| Có trong MVP | Để sau |
| --- | --- |
| 4 loại hàng: thẻ lẻ, nguyên seal, thẻ đã grade, phụ kiện | Marketplace C2C, đấu giá, buylist |
| Lọc, tìm kiếm tiếng Việt, gợi ý khi gõ | Biểu đồ lịch sử giá |
| Giỏ hàng có giữ hàng 15 phút | Wishlist, báo có hàng lại |
| COD, VietQR, VNPay | MoMo, ZaloPay, thẻ quốc tế |
| GHN | GHTK, Viettel Post |
| Đăng nhập email, OTP số điện thoại, Google; mua không cần đăng ký | Facebook, tích điểm, bộ sưu tập cá nhân |
| Mã giảm giá, giới hạn số lượng mỗi khách | Pre-order |
| Admin: sản phẩm, nhập CSV, tồn kho, đơn, hoàn tiền, báo cáo cơ bản, phân quyền, log | Đồng bộ giá từ TCGplayer, Cardmarket |

---

## 2. Kiến trúc tổng thể

```
Trình duyệt (mobile-first)
   │
   ▼
Next.js App Router trên Vercel (region Singapore)
   ├─ Server Components    → đọc danh mục, trang thẻ (có cache)
   ├─ Server Actions       → giỏ hàng, đặt hàng, admin
   ├─ Route Handlers       → webhook thanh toán, phí ship, cron
   └─ Client Components    → bộ lọc, giỏ (Zustand), hiệu ứng holo
   │
   ▼
Supabase (Singapore)
   ├─ Postgres + RLS + hàm RPC (giữ hàng, đặt hàng)
   ├─ Auth (email, OTP, Google, khách vãng lai ẩn danh)
   ├─ Storage (ảnh thẻ, ảnh thẻ grade)
   ├─ Realtime (tồn kho khi mở bán set hot)
   └─ pg_cron (nhả hàng hết hạn giữ, hủy đơn chưa thanh toán)

Dịch vụ ngoài: VNPay · VietQR · GHN · Resend (email) · Cloudflare Turnstile (chống bot)
```

Nguyên tắc:

- **Mọi thao tác đổi tiền hoặc tồn kho chạy trong hàm Postgres**, gọi qua `supabase.rpc()`. Next.js không tự cộng trừ kho.
- **Khóa `service_role` chỉ dùng ở server** (webhook, cron, admin import), không bao giờ lộ ra trình duyệt.
- **Khách vãng lai dùng Supabase anonymous sign-in**, nên có `user_id` ngay từ lúc thêm vào giỏ. RLS và giữ hàng vì thế chạy giống hệt người đã đăng nhập. Khi khách đăng ký, tài khoản ẩn danh được nâng cấp và giữ nguyên giỏ.

---

## 3. Cấu trúc thư mục

```
sell_card/
├─ app/
│  ├─ (shop)/                       # layout có header, tìm kiếm, nút giỏ cố định
│  │  ├─ page.tsx                   # trang chủ
│  │  ├─ [game]/page.tsx            # danh sách theo game: /pokemon
│  │  ├─ [game]/[set]/page.tsx      # danh sách theo set: /pokemon/sv08
│  │  ├─ card/[slug]/page.tsx       # chi tiết lá bài
│  │  ├─ graded/page.tsx            # danh sách thẻ đã grade
│  │  ├─ graded/[id]/page.tsx       # chi tiết một thẻ grade
│  │  ├─ sealed/page.tsx
│  │  ├─ accessories/page.tsx
│  │  ├─ search/page.tsx
│  │  ├─ cart/page.tsx
│  │  ├─ checkout/page.tsx
│  │  ├─ checkout/result/page.tsx   # trang về sau khi thanh toán
│  │  ├─ track/[code]/page.tsx      # tra cứu đơn không cần đăng nhập
│  │  └─ policies/[slug]/page.tsx   # đổi trả, bảo mật, vận chuyển
│  ├─ (auth)/login/page.tsx
│  ├─ account/                      # đơn hàng, địa chỉ, thông tin
│  ├─ admin/                        # khu quản trị, chặn bằng middleware + RLS
│  └─ api/
│     ├─ webhooks/vnpay/route.ts
│     ├─ shipping/quote/route.ts
│     └─ cron/expire-orders/route.ts
├─ components/
│  ├─ ui/                           # shadcn/ui
│  ├─ grid/                         # GridFrame, Crosshair, SpecLabel
│  ├─ catalog/                      # CardTile, FilterSidebar, FilterSheet, ActiveChips
│  ├─ card-detail/                  # HoloImage, ImageZoom, ListingTable, SpecSheet
│  └─ checkout/
├─ lib/
│  ├─ supabase/{client,server,admin}.ts
│  ├─ payments/{vnpay,vietqr}.ts
│  ├─ shipping/ghn.ts
│  ├─ email/                        # mẫu email Resend
│  ├─ validators/                   # schema Zod dùng chung form và server
│  └─ format.ts                     # định dạng tiền VND, mã set
├─ stores/cart.ts                   # Zustand
├─ supabase/
│  ├─ config.toml
│  ├─ migrations/
│  ├─ seed.sql
│  └─ tests/                        # pgTAP: RLS, trừ kho
├─ e2e/                             # Playwright
├─ Dockerfile.dev
├─ compose.yaml
├─ .env.example
└─ .devcontainer/devcontainer.json
```

---

## 4. Danh sách trang

| Trang | Đường dẫn | Mức Tech Grid | Cách render | Nội dung chính |
| --- | --- | --- | --- | --- |
| Trang chủ | `/` | Mạnh | ISR 60 giây | Tiêu đề pixel, lưới bento, thẻ nổi bật trong khung ngắm, dải game chạy ngang, hàng mới về |
| Danh sách theo game, set | `/[game]`, `/[game]/[set]` | Nhẹ | Động theo `searchParams`, cache theo tag | Bộ lọc, chip lọc đang chọn, sắp xếp, lưới thẻ 5:7 |
| Thẻ grade, nguyên seal, phụ kiện | `/graded`, `/sealed`, `/accessories` | Nhẹ | Như trên | Lưới sản phẩm, bộ lọc riêng từng loại |
| Tìm kiếm | `/search?q=` | Nhẹ | Động | Kết quả tìm gần đúng, gợi ý "Có phải bạn tìm…" |
| Chi tiết lá bài | `/card/[slug]` | Vừa | ISR, `revalidateTag('card:<id>')` khi admin sửa; tồn kho lấy mới | Ảnh lớn có zoom và holo, phiếu thông số, bảng các phiên bản (tình trạng × ngôn ngữ × finish) với giá và tồn kho riêng |
| Chi tiết thẻ grade | `/graded/[id]` | Vừa | ISR | Ảnh thật hai mặt, hãng chấm, điểm, số chứng nhận, link tra cứu trên web hãng chấm |
| Giỏ hàng | `/cart` | Tối thiểu | Động | Đồng hồ giữ hàng, cảnh báo hết hàng |
| Thanh toán | `/checkout` | Tối thiểu | Động | Địa chỉ, phí ship GHN, phương thức thanh toán, mã giảm giá |
| Theo dõi đơn | `/track/[code]`, `/account/orders` | Tối thiểu | Động | Trạng thái đơn, mã vận đơn |
| Admin | `/admin/*` | Không | Động | Xem mục 8 |

Thanh điều hướng trên điện thoại: logo, ô tìm kiếm luôn hiện, nút giỏ cố định góc dưới; menu game dạng chip cuộn ngang.

---

## 5. Cơ sở dữ liệu

### 5.1 Sơ đồ bảng

```
games ─< sets ─< cards ─< listings ─┐
                   └──< graded_items ┤
products (seal, phụ kiện) ─< listings│
                                     ├─< order_items >─ orders ─< payments
profiles ─< addresses                │                   └─< shipments
   └──< cart_holds >─────────────────┘
coupons ─< orders            staff (user_id, role)       audit_logs
```

### 5.2 Các bảng chính

| Bảng | Cột quan trọng | Ghi chú |
| --- | --- | --- |
| `games` | `code` (pokemon, onepiece, yugioh, mtg), `name`, `color` | Màu nhận diện mỗi game |
| `sets` | `game_id`, `code` (SV08), `name`, `release_date`, `total_cards` | |
| `cards` | `set_id`, `number` (238/191), `name`, `rarity`, `image_path`, `slug`, `search_text` | Thông tin chung, không có giá |
| `products` | `kind` (sealed, accessory), `game_id`, `name`, `image_path`, `slug` | Booster box, ETB, sleeve… |
| `listings` | `card_id` hoặc `product_id`, `condition` (NM, LP, MP, HP, DMG), `language` (EN, JP, VN, CN), `finish` (normal, holo, reverse_holo), `first_edition`, `price`, `stock`, `reserved`, `max_per_customer`, `status` (draft, active, archived), `sku` | **Đơn vị bán.** Ràng buộc duy nhất theo (card_id, condition, language, finish, first_edition) |
| `graded_items` | `card_id`, `grader` (PSA, BGS, CGC), `grade`, `cert_number`, `front_image`, `back_image`, `price`, `status` (available, reserved, sold) | Mỗi thẻ là một bản ghi, tồn kho luôn là 1 |
| `cart_holds` | `user_id`, `listing_id` hoặc `graded_item_id`, `qty`, `expires_at` | Giữ hàng 15 phút |
| `orders` | `code` (CV-261209-0001), `user_id`, `status`, `subtotal`, `shipping_fee`, `discount`, `total`, `payment_method`, `shipping_address` (jsonb, chụp lại lúc đặt), `coupon_id` | |
| `order_items` | `order_id`, `listing_id` hoặc `graded_item_id`, `qty`, `unit_price`, `snapshot` (jsonb tên, set, tình trạng) | Lưu lại thông tin lúc mua, admin sửa sản phẩm không ảnh hưởng đơn cũ |
| `payments` | `order_id`, `provider`, `provider_txn_id` (unique), `amount`, `status`, `raw` (jsonb) | Chỉ server ghi |
| `shipments` | `order_id`, `carrier`, `tracking_code`, `status`, `fee` | |
| `profiles` | `id` = `auth.users.id`, `full_name`, `phone` | |
| `addresses` | `user_id`, tỉnh/huyện/xã theo mã GHN, `detail`, `is_default` | |
| `coupons` | `code`, `type` (percent, fixed), `value`, `min_total`, `max_uses`, `used_count`, `starts_at`, `ends_at` | |
| `staff` | `user_id`, `role` (admin, staff) | Tách khỏi `profiles` để người dùng không tự sửa quyền của mình |
| `audit_logs` | `actor_id`, `action`, `entity`, `entity_id`, `diff` (jsonb), `created_at` | Ghi bằng trigger trên các bảng admin sửa |

Quy ước: tiền lưu `bigint` theo đồng (VND không có số lẻ), khóa chính `uuid`, mọi bảng có `created_at`, `updated_at`.

### 5.3 Phân quyền (RLS)

| Nhóm bảng | Ai đọc | Ai ghi |
| --- | --- | --- |
| `games`, `sets`, `cards`, `products`, `listings` (active), `graded_items` (available) | Mọi người | Staff |
| `profiles`, `addresses`, `cart_holds` | Chính chủ | Chính chủ (`cart_holds` chỉ qua RPC) |
| `orders`, `order_items`, `shipments` | Chính chủ, staff | Chỉ qua RPC; staff đổi trạng thái |
| `payments` | Chính chủ (chỉ đọc), staff | Chỉ `service_role` (webhook) |
| `coupons`, `staff`, `audit_logs` | Staff | Admin |

Hàm `is_staff()` và `is_admin()` (security definer) dùng trong các policy.

### 5.4 Hàm Postgres (RPC)

| Hàm | Việc làm |
| --- | --- |
| `reserve_item(listing_id, qty)` | Kiểm tra `stock - reserved >= qty` và `max_per_customer`, tăng `reserved`, tạo hoặc gia hạn `cart_holds`. Một câu `UPDATE … WHERE` nên hai người bấm cùng lúc không thể cùng lấy lá cuối |
| `release_item(hold_id)` | Bỏ khỏi giỏ, trả lại `reserved` |
| `place_order(address, payment_method, coupon_code)` | Trong một giao dịch: kiểm tra hold còn hạn, tính tiền, áp mã giảm giá, tạo `orders` và `order_items`, trừ `stock` và `reserved`, xóa hold |
| `mark_order_paid(order_id, provider, txn_id, amount)` | Chỉ webhook gọi. Kiểm tra số tiền khớp, idempotent theo `provider_txn_id` |
| `cancel_order(order_id)` | Hoàn lại tồn kho |
| `release_expired_holds()` | pg_cron chạy mỗi phút |
| `expire_unpaid_orders()` | pg_cron: đơn VNPay hoặc VietQR quá 30 phút chưa trả tiền thì hủy và hoàn kho |
| `search_catalog(q, filters, sort, page)` | Full-text + `unaccent` + `pg_trgm`, trả kết quả và số lượng theo từng bộ lọc |

Phác thảo hàm giữ hàng:

```sql
create function reserve_item(p_listing uuid, p_qty int)
returns uuid
language plpgsql security definer set search_path = public as $$
declare v_hold uuid;
begin
  update listings
     set reserved = reserved + p_qty
   where id = p_listing
     and status = 'active'
     and stock - reserved >= p_qty;
  if not found then
    raise exception 'OUT_OF_STOCK';
  end if;

  insert into cart_holds (user_id, listing_id, qty, expires_at)
  values (auth.uid(), p_listing, p_qty, now() + interval '15 minutes')
  on conflict (user_id, listing_id)
  do update set qty = cart_holds.qty + excluded.qty,
                expires_at = excluded.expires_at
  returning id into v_hold;

  return v_hold;
end $$;
```

### 5.5 Tìm kiếm tiếng Việt

- `unaccent` không phải hàm `immutable`, nên tạo hàm bọc `f_unaccent()` để dùng trong index.
- Cột `cards.search_text` = tên + mã set + số thứ tự, bỏ dấu, chữ thường.
- Index GIN `pg_trgm` trên `search_text` cho tìm gần đúng khi gõ sai, gợi ý tự động dùng `similarity()`.
- Khi có hàng chục nghìn sản phẩm thì chuyển sang Meilisearch.

---

## 6. Luồng mua hàng

```
Xem thẻ → chọn phiên bản (tình trạng, ngôn ngữ, finish)
   → "Thêm vào giỏ" → reserve_item → giỏ hiện đồng hồ 15:00
   → Checkout: chọn địa chỉ → /api/shipping/quote (GHN) → chọn thanh toán
   → place_order
        ├─ COD    → đơn "chờ xác nhận" → email xác nhận
        ├─ VietQR → hiện mã QR, nội dung chuyển khoản = mã đơn
        │           → staff bấm xác nhận trong admin (sau này dùng SePay/Casso tự động)
        └─ VNPay  → chuyển sang VNPay → IPN về /api/webhooks/vnpay
                    → kiểm tra chữ ký và số tiền → mark_order_paid → email
```

Trạng thái đơn:

```
VNPay, VietQR:  pending_payment → paid ──┐
COD:            confirmed ───────────────┴→ packing → shipping → delivered

pending_payment, confirmed → cancelled (hoàn kho)
paid, delivered            → refunded
```

Trang `/checkout/result` chỉ hiển thị kết quả; **chỉ IPN mới đổi trạng thái đơn**.

Chống bot khi mở bán set hot: Cloudflare Turnstile ở bước checkout, giới hạn số lượng mỗi khách trong `reserve_item`, giới hạn số request theo IP ở Route Handler.

---

## 7. Hệ thống giao diện

### 7.1 Design token (Tailwind)

| Token | Giá trị | Dùng cho |
| --- | --- | --- |
| `bg` | `#E9E9E9` | Nền trang |
| `grid` | `#CFCFCF` | Đường lưới, viền ô |
| `ink` | `#111111` | Chữ |
| `accent` | `#FF6B1A` | Nút chính, giá đang giảm, điểm nhấn (đổi một chỗ nếu chốt màu vàng) |
| `ok` / `danger` / `preorder` | xanh lá / đỏ / cam | Còn hàng / hết hàng / pre-order |
| `game-*` | mỗi game một màu | Chấm màu nhỏ cạnh tên game |
| `font-display` | Silkscreen | Tiêu đề **tiếng Anh** (font pixel thiếu dấu tiếng Việt) |
| `font-mono` | JetBrains Mono | Thông số thẻ: `SV08 · 238/191 · NM · PSA 10` |
| `font-sans` | Be Vietnam Pro | Nội dung, tên thẻ, giá |

Font tải bằng `next/font` (tự host, có subset `vietnamese`). Mật độ lưới đặt bằng `data-grid="strong | light | none"` trên layout từng trang, nên một bộ component dùng được cho mọi mức Tech Grid.

### 7.2 Component

| Component | Mô tả |
| --- | --- |
| `GridFrame`, `GridCell` | Khung lưới mảnh, độ đậm theo `data-grid` |
| `Crosshair` | Ô vuông đánh dấu góc, khung ngắm cho thẻ hiếm và thẻ grade |
| `SpecLabel` | Nhãn monospace kiểu nhãn hãng chấm điểm |
| `CardTile` | Ảnh tỷ lệ 5:7, tên, set, tình trạng, giá (giá đậm và lớn nhất) |
| `ConditionBadge`, `RarityBadge`, `StockBadge` | Nhãn màu nhỏ |
| `FilterSidebar` / `FilterSheet` | Cột trái cố định trên máy tính / bảng trượt từ dưới lên trên điện thoại; cùng một state lưu trong URL |
| `ActiveFilterChips` | Chip bộ lọc đang chọn có nút X |
| `HoloImage` | Hiệu ứng holo khi rê chuột; tắt trên màn hình cảm ứng và khi bật `prefers-reduced-motion` |
| `ImageZoom` | Phóng to ảnh lá bài |
| `ListingTable` | Bảng các phiên bản của một lá: tình trạng × ngôn ngữ × finish, giá, tồn kho, nút thêm |
| `SearchBar` | Gợi ý khi gõ, debounce 200 ms |
| `StickyCartButton` | Nút giỏ cố định trên điện thoại, có số lượng |
| `HoldTimer` | Đồng hồ giữ hàng trong giỏ |

### 7.3 Lưới sản phẩm

| Màn hình | Số cột |
| --- | --- |
| Điện thoại (< 640px) | 2 |
| Tablet (640–1024px) | 3–4 |
| Máy tính (> 1024px) | 4–6 (có cột lọc bên trái) |

Ảnh qua `next/image`, định dạng AVIF/WebP, lazy-load; 8 ảnh đầu trang tải ưu tiên.

### 7.4 Thứ tự làm giao diện

1. Chuyển trang mẫu Card Vault sang token và component Tailwind ở trên.
2. Dựng `CardTile` và trang danh sách trước (trang được xem nhiều nhất).
3. Trang chi tiết, rồi trang chủ (nhiều trang trí nhất nên làm sau).
4. Giỏ và thanh toán dùng shadcn/ui gần như mặc định.

---

## 8. Trang quản trị `/admin`

| Trang | Chức năng |
| --- | --- |
| `/admin` | Doanh thu hôm nay/tuần, đơn chờ xử lý, hàng sắp hết |
| `/admin/catalog` | Game, set, lá bài; nhập dữ liệu thẻ Pokémon từ Pokémon TCG API |
| `/admin/inventory` | Tồn kho theo từng lá × tình trạng × ngôn ngữ, sửa giá và số lượng ngay trên bảng |
| `/admin/graded` | Thêm thẻ grade, tải ảnh hai mặt |
| `/admin/import` | Nhập CSV/Excel: tải file → xem trước → kiểm tra bằng Zod → báo lỗi từng dòng → ghi vào DB |
| `/admin/orders` | Lọc theo trạng thái, xác nhận VietQR, tạo vận đơn GHN, in phiếu, đổi trả, hoàn tiền |
| `/admin/coupons` | Mã giảm giá |
| `/admin/reports` | Doanh thu, hàng bán chạy, hàng tồn lâu |
| `/admin/staff` | Phân quyền admin/staff |
| `/admin/audit` | Log thao tác |

Middleware chặn `/admin` khi người dùng không có trong bảng `staff`; RLS chặn thêm một lớp ở database.

---

## 9. Kế hoạch triển khai

### Giai đoạn 1: MVP, 12 tuần (6 sprint × 2 tuần)

| Sprint | Tuần | Việc | Xong khi |
| --- | --- | --- | --- |
| 0 | 1 | Khung Next.js, Tailwind, shadcn/ui; Docker dev (`Dockerfile.dev`, `compose.yaml`); Supabase CLI; ESLint, Prettier; CI GitHub Actions (lint, typecheck, build, test); `.env.example`; Supabase client server/browser dùng chung tên cookie | Cả nhóm clone về chạy được bằng 3 lệnh |
| 1 | 2–3 | Migration toàn bộ bảng, RLS, hàm RPC, `seed.sql`; test pgTAP cho RLS và trừ kho; design token, font, `GridFrame`, `CardTile` | Test chạy 50 lệnh giữ hàng song song không bán vượt tồn kho |
| 2 | 4–5 | Trang chủ, danh sách, bộ lọc (URL state), tìm kiếm, trang chi tiết lá bài và thẻ grade | Duyệt và tìm thẻ trên điện thoại mượt, Lighthouse mobile ≥ 90 |
| 3 | 6–7 | Đăng nhập (email, OTP, Google, ẩn danh), giỏ hàng + giữ hàng, tài khoản (địa chỉ, đơn hàng) | Khách vãng lai thêm vào giỏ, đăng ký vẫn giữ giỏ |
| 4 | 8–9 | Checkout, COD, VietQR, VNPay (sandbox), phí ship GHN, mã giảm giá, email Resend | Đặt và trả tiền thành công trên sandbox; IPN giả mạo bị từ chối |
| 5 | 10–11 | Admin: catalog, tồn kho, import CSV, đơn hàng, vận đơn GHN, hoàn tiền, báo cáo, phân quyền, log | Shop tự nhập hàng và xử lý đơn không cần dev |
| 6 | 12 | Trang chính sách, SEO (sitemap, metadata, dữ liệu có cấu trúc), Turnstile, rate limit, sao lưu, Supabase gói trả phí, domain, thông báo Bộ Công Thương | Ra mắt |

### Giai đoạn 2: giữ chân khách

- Wishlist, báo có hàng lại qua email.
- Bộ sưu tập cá nhân và tổng giá trị.
- Tích điểm, hạng thành viên.
- Pre-order cho set sắp ra mắt.
- Lịch sử giá và biểu đồ; đồng bộ giá tham khảo từ TCGplayer, Cardmarket, PriceCharting.
- MoMo, ZaloPay; GHTK, Viettel Post; đăng nhập Facebook.
- Đánh giá của khách; tin tức, hướng dẫn chơi và xây deck.
- Chuyển tìm kiếm sang Meilisearch nếu cần.

### Giai đoạn 3: mở rộng mô hình

- Marketplace C2C: người bán, giữ tiền trung gian, hoa hồng.
- Đấu giá thẻ hiếm và thẻ grade (dùng Supabase Realtime).
- Buylist: thu mua, đổi thẻ lấy tiền hoặc tín dụng.
- Livestream mở pack, mở pack hộ.
- Kiểm định thật/giả, gửi grade hộ.
- Bán ra nước ngoài: thẻ quốc tế, PayPal.

---

## 10. Kiểm thử

| Loại | Công cụ | Kiểm tra gì |
| --- | --- | --- |
| Database | pgTAP (`supabase test db`) | RLS từng bảng, `reserve_item` và `place_order` khi chạy song song, idempotent của `mark_order_paid` |
| Unit | Vitest | Schema Zod, tính tiền, ký và kiểm chữ ký VNPay |
| E2E | Playwright | Duyệt → lọc → thêm giỏ → checkout COD trên điện thoại; luồng VNPay sandbox |
| Hiệu năng | Lighthouse CI | Trang danh sách và chi tiết trên mobile |

CI chạy lint, typecheck, Vitest và pgTAP trên mọi pull request; Playwright chạy trên Vercel preview.

---

## 11. Môi trường

| Môi trường | Next.js | Supabase |
| --- | --- | --- |
| Local | Docker (`compose.yaml`) | Supabase CLI |
| Preview | Vercel preview theo mỗi PR | Project staging |
| Production | Vercel | Supabase gói trả phí, Singapore, có sao lưu |

Migration chạy lên staging khi merge vào `main`, lên production khi tạo release.

---

## 12. Cần chốt trước khi code

- [ ] Tên shop và màu nhấn (cam hay vàng).
- [ ] Cho khách mua không cần đăng ký? (đề xuất: có, dùng anonymous sign-in)
- [ ] Cổng thanh toán online đầu tiên (đề xuất VNPay) và cách xác nhận VietQR (thủ công trước, SePay/Casso sau).
- [ ] Đơn vị vận chuyển đầu tiên (đề xuất GHN).
- [ ] Ảnh: Supabase Storage hay Cloudinary (đề xuất Supabase Storage cho MVP).
- [ ] Game nào lên kệ đầu tiên (đề xuất Pokémon, vì có Pokémon TCG API để nhập dữ liệu nhanh).
