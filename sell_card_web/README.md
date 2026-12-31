> **Bản cũ (Next.js + Supabase).** Web đã chuyển sang React + Node.js + MySQL ở `client/`, `server/`, `shared/`: xem [README ở thư mục gốc](../README.md). Thư mục này và `sql/` giữ lại để đối chiếu.
> Chạy bằng Docker: thêm `--profile next` vào các lệnh `docker compose` bên dưới.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Chạy môi trường dev bằng Docker

`compose.yaml` nằm ở thư mục gốc của repo, `Dockerfile` nằm trong `docker/web/`. Container chỉ cung cấp Node.js, không tự cài package hay tự chạy app. Chạy các lệnh ở thư mục gốc của repo:

```bash
docker compose up -d --build              # bật container (chỉ lần đầu hoặc khi sửa Dockerfile mới cần --build)
docker compose exec web npm i             # cài package theo package.json
docker compose exec web npm i <package>   # cài thêm package
docker compose exec web npm run dev       # chạy app tại http://localhost:3000, Ctrl+C để dừng
docker compose exec web bash              # mở shell trong container để gõ lệnh trực tiếp
docker compose down                       # tắt container (giữ node_modules trong volume)
docker compose down -v                    # tắt và xoá volume node_modules/.next
```

- `sell_card_web/` được mount vào `/app` trong container nên sửa file là hot reload ngay; `node_modules` và `.next` nằm trong volume riêng, không dùng chung với máy host.
- Sau khi `git pull` có package mới, tự chạy lại `docker compose exec web npm i`.
- Không xoá thư mục `sell_card_web/node_modules` và `sell_card_web/.next` trên máy host khi container đang chạy: đó là điểm gắn volume, xoá đi thì Next báo `Could not find the Next.js package`. Lỡ xoá thì chạy `docker compose up -d --force-recreate`.
- Hot reload dùng polling (mặc định 1000 ms) vì Docker Desktop trên Windows/macOS không báo sự kiện đổi file vào container. Nếu code nằm trong filesystem của WSL2 hoặc chạy Docker trên Linux, tắt polling bằng biến `WATCH_POLL_INTERVAL_MS=0`. Đổi cổng trên máy host bằng biến `WEB_PORT`.

## Database (Supabase)

Web đọc và ghi toàn bộ dữ liệu trên Supabase cloud: không còn dữ liệu mẫu trong code, **chưa có `.env.local` thì web không chạy**.

### Tạo database

Mở Supabase Dashboard > SQL Editor, dán cả file rồi Run:

| Thứ tự | File | Nội dung |
| --- | --- | --- |
| 1 | `sql/tcg_shop_schema.sql` | **Tất cả** bảng, enum, hàm, trigger, RLS, view và bucket ảnh. Chạy một lần là đủ |
| 2 | `sql/seed.sql` | Dữ liệu mẫu (game, set, sản phẩm, tồn kho, lịch sử giá, đơn mẫu), không bắt buộc. Chạy 1 lần, khi database còn trống |

> **Cảnh báo:** `tcg_shop_schema.sql` xóa từng bảng nếu đã có rồi mới tạo lại. Chạy cả file trên database đang bán là **mất hết sản phẩm, đơn hàng và vai trò admin** (tài khoản trong Authentication vẫn còn). File chạy trong một giao dịch, lỗi giữa chừng thì dữ liệu cũ còn nguyên.

Database đang bán mà chỉ cần cập nhật hàm: bôi đen **phần 6** của file (tới dòng `HẾT PHẦN 6`) rồi Run, không đụng tới dữ liệu. Thêm / đổi cột thì viết `ALTER TABLE` riêng cho database đó, đồng thời sửa file.

Sửa schema thì sửa `sql/tcg_shop_schema.sql` và `sell_card_web/src/lib/supabase/database.types.ts` cho khớp nhau (kiểu viết tay; có thể sinh lại bằng `npx supabase gen types typescript --project-id <project-ref>`).

### Tạo tài khoản quản trị

1. Đăng ký trên web, hoặc Dashboard > Authentication > Users > Add user (tick Auto Confirm User). Trigger tự tạo dòng `profiles` với vai trò `customer`.
2. Nâng quyền trong SQL Editor:

   ```sql
   UPDATE public.profiles SET role = 'admin'
   WHERE id = (SELECT id FROM auth.users WHERE email = '<email của bạn>');
   ```

3. Đăng xuất / đăng nhập lại rồi mở `/admin`. Các vai trò sau đó đổi được ngay trong `/admin/users`.

Vai trò nằm ở `profiles.role` (`customer`, `staff`, `admin`). Người dùng không tự sửa được cột này (chỉ được cấp quyền UPDATE các cột tên, số điện thoại, địa chỉ, nhận tin).

### Cách dữ liệu được bảo vệ

- **RLS bật trên mọi bảng.** Khóa publishable (lộ ra trình duyệt được) chỉ đọc được hàng đang bán, profile và đơn của chính mình.
- **Ghi đơn hàng chỉ qua hàm SQL** `place_order`, `change_order_status`, `set_payment_status`: chỉ khóa secret (server) gọi được. Hàm khoá dòng tồn kho, lấy giá từ database, kiểm tra bước chuyển trạng thái hợp lệ, cập nhật `stock` / `reserved` và ghi `inventory_transactions`, `order_events` trong cùng một transaction.
- **Ghi sản phẩm và tồn kho qua hàm SQL** `save_product`, `save_listing`, `adjust_stock`, `set_product_active` (phần 6c), cũng chỉ server gọi được. Tồn kho chỉ cộng / trừ kèm một dòng `inventory_transactions`, không ghi đè. Sản phẩm không xóa được, chỉ ẩn.
- **Chống đặt đơn ảo** (`place_order_guarded`): mỗi IP tối đa 5 đơn / 10 phút và 20 đơn / ngày (nhân viên đặt hộ không tính), mỗi số điện thoại tối đa 3 đơn chờ xác nhận; tra cứu đơn tối đa 20 lần / 10 phút. Chỉ lưu mã băm của IP.
- **Khóa tài khoản** có hiệu lực ngay ở web (`lib/auth/session.ts`) và ở RLS (`is_staff()`), không chờ phiên hết hạn.
- **Lịch sử giá** của thẻ lẻ theo một tình trạng cố định (`products.price_condition`, tốt nhất lúc thêm sản phẩm), nên ẩn / thêm tình trạng khác không làm biểu đồ nhảy giá. Tháng không đổi giá thì web lấy giá của tháng trước đó.
- **Hàng đặt trước** tính theo ngày phát hành hiện tại của set (sửa ở trang sản phẩm trong admin), kể cả với đơn đã đặt.
- Ảnh sản phẩm nằm trong bucket công khai `product-images`; chỉ server tải lên được, sau khi kiểm tra là nhân viên.
- Tồn kho: đơn chờ xác nhận chỉ **giữ hàng** (`reserved`); xác nhận (đóng gói) mới **trừ kho** (`stock`); hủy / hoàn thì trả lại. Số còn bán = `stock - reserved`.
- View `user_overview` (profile + email, trạng thái, số đơn, tổng chi) chỉ khóa secret đọc được.

## Kết nối Supabase

1. Copy `sell_card_web/.env.example` thành `sell_card_web/.env.local` và điền (Supabase Dashboard > Project Settings > API Keys). `.env.local` không được commit.

   | Biến | Ghi chú |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | URL project |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...`, được phép lộ ra trình duyệt |
   | `SUPABASE_SECRET_KEY` | `sb_secret_...`, **chỉ server**, bỏ qua RLS. Không bao giờ đặt tiền tố `NEXT_PUBLIC_` |
   | `NEXT_PUBLIC_SITE_URL` | URL web (dev: `http://localhost:3000`), dùng cho link trong email và chuyển hướng sau đăng nhập Google / Facebook |

2. Khởi động lại `npm run dev` để Next đọc biến mới.

| File | Dùng ở đâu |
| --- | --- |
| `lib/supabase/client.ts` | Client Component, hooks (ví dụ `hooks/use-auth.ts`) |
| `lib/supabase/server.ts` | Dữ liệu theo người đang đăng nhập (RLS theo phiên). Gọi `cookies()` nên với Cache Components phần dùng nó phải nằm trong `<Suspense>` |
| `lib/supabase/public.ts` | Danh mục công khai trong hàm `"use cache"`: không đọc cookie, quyền anon, kết quả cache dùng chung |
| `lib/supabase/admin.ts` | Khóa secret: đặt đơn, trang quản trị. Chỉ dùng sau khi đã kiểm tra quyền (`lib/auth/session.ts`) |
| `lib/supabase/database.types.ts` | Kiểu TypeScript của database, để supabase-js kiểm tra tên bảng / cột |
| `lib/supabase/proxy.ts` + `src/proxy.ts` | Chạy trước mỗi request, đổi token hết hạn và ghi lại cookie (`src/proxy.ts` còn chọn ngôn ngữ). Không chặn trang nào |
| `lib/supabase/config.ts` | Đọc biến môi trường, tên cookie phiên cố định `sb-sell-card-auth-token` cho cả client và server |
| `lib/auth/session.ts` | Người đang đăng nhập + vai trò; `requireStaff()` chặn trang quản trị, `assertStaff()` / `assertAdmin()` chặn API quản trị |

- Danh mục được cache theo tag `catalog` (`constants/cache.ts`). Thao tác làm đổi giá / tồn kho qua web (đặt đơn, đổi trạng thái đơn, sửa sản phẩm) tự làm mới cache (sửa sản phẩm: lượt xem kế tiếp thấy ngay; đơn hàng: sau một lượt xem). **Sửa dữ liệu trực tiếp trong Dashboard thì web thấy sau tối đa khoảng 1 giờ** (`cacheLife("hours")`) hoặc khi khởi động lại dev server. Hàng pre-order chuyển sang đã phát hành trong vòng khoảng 1 giờ sau 0h giờ Việt Nam.
- `npm run build` cần `.env.local` và kết nối được Supabase, vì trang chủ / danh mục được prerender từ database.
- `compose.yaml` để trống `SUPABASE_INTERNAL_URL`, nên server trong container gọi thẳng URL cloud. Muốn dùng Supabase local (Supabase CLI) thì đặt `SUPABASE_INTERNAL_URL=http://host.docker.internal:54321` trong file `.env` ở thư mục gốc repo rồi `docker compose up -d`.
- Sửa `compose.yaml` xong phải chạy `docker compose up -d` để tạo lại container (dev server đang chạy sẽ dừng, chạy lại `docker compose exec web npm run dev`).

## Cấu trúc thư mục `sell_card_web/src`

```
src/
├── app/                    # CHỈ routing của Next.js: page, layout, route handler
│   ├── [lang]/             #   vi hoặc en, do proxy.ts chọn theo cookie (không hiện trên URL)
│   │   ├── layout.tsx      #     root layout: <html>, <body>, font, CSS toàn cục, câu chữ cho Client Component
│   │   ├── (shop)/         #     route group cho phần shop (không hiện trên URL): gắn layouts/main-layout.tsx
│   │   └── (admin)/        #     route group trang quản trị (layout chặn người không phải nhân viên)
│   ├── auth/               #   callback, confirm, signout của Supabase Auth
│   └── api/                #   cards, orders (đặt đơn, tra cứu), admin/orders, admin/products, admin/users → gọi controller
├── controllers/            # Nhận request HTTP, kiểm tra input (DTO), gọi service, trả response
├── services/               # Nghiệp vụ của shop; lấy dữ liệu qua repository, trả về DTO; kiểm quyền đọc dữ liệu quản trị
├── repositories/           # Tầng DUY NHẤT truy cập database (Supabase)
│   └── mappers/            #   dòng database → model của app
├── models/                 # Kiểu dữ liệu đúng như trong database
│   └── dto/                #   Dữ liệu vào/ra: query, body, response + hàm parse/chuyển đổi
├── constants/              # Hằng số dùng chung: game, tình trạng thẻ, đường dẫn...
├── i18n/                   # Câu chữ hiện cho người dùng: vi/ (bản gốc) và en/, cách viết tiền và ngày
├── components/             # Component giao diện, nhận dữ liệu qua props
│   ├── ui/                 #   component chung không có nghiệp vụ (badge, button...)
│   └── card/               #   component theo tính năng (thẻ bài)
├── hooks/                  # React hooks cho Client Component (state, gọi API)
├── layouts/                # Khung trang: main-layout (shop), admin-layout (quản trị)
├── lib/                    # Hàm tiện ích không thuộc tầng nào (format, validation...)
│   ├── auth/               #   phiên đăng nhập phía server, chặn trang / API quản trị
│   └── supabase/           #   kết nối Supabase: config, client (trình duyệt), server, public, admin, proxy, kiểu DB
└── proxy.ts                # Proxy của Next.js 16 (tên cũ: middleware): chọn ngôn ngữ, làm mới phiên đăng nhập Supabase
```

### Luồng gọi giữa các tầng

```
Trang (Server Component)   app/**/page.tsx ─────────────────► services ─► repositories ─► database
API (Route Handler)        app/api/**/route.ts ─► controllers ─► services ─► repositories ─► database
Client Component           components ─► hooks ─► fetch /api/... (đi tiếp theo dòng trên)
```

- Server Component gọi thẳng service, không cần đi qua API.
- `controllers`, `services`, `repositories` có `import "server-only"`: lỡ import vào Client Component là build báo lỗi ngay.
- `models/dto` và `constants` dùng được ở cả server và client.
- Quy tắc import giữa các tầng được kiểm tra bằng ESLint (`eslint.config.mjs`). Ví dụ component import service thì `npm run lint` báo lỗi.

| Thư mục | Được import | Không được import |
| --- | --- | --- |
| `app` | mọi tầng trừ repositories | `repositories` |
| `i18n` | constants, i18n | mọi tầng khác (mọi tầng đều được import `i18n`) |
| `controllers` | services, models, constants | repositories, UI |
| `services` | repositories, models, constants | controllers, UI |
| `repositories` | models, constants | mọi tầng khác |
| `components`, `hooks`, `layouts` | nhau, models (type), constants | controllers, services, repositories |
| `models`, `constants` | nhau | mọi tầng khác |

### Thêm một tính năng mới (ví dụ: đơn hàng)

1. `constants/`: hằng số nếu có (trạng thái đơn...).
2. `models/order.model.ts`: kiểu dữ liệu trong database.
3. `models/dto/order.dto.ts`: dữ liệu vào/ra và hàm parse/chuyển đổi.
4. `repositories/order.repository.ts`: truy vấn database.
5. `services/order.service.ts`: nghiệp vụ.
6. `controllers/order.controller.ts` + `app/api/orders/route.ts`: nếu cần API.
7. `components/order/`, `hooks/`, `app/[lang]/(shop)/orders/page.tsx`: giao diện.
8. `i18n/vi/` và `i18n/en/`: câu chữ, xem mục dưới.

Đặt tên file: chữ thường, nối bằng gạch ngang (`card-item.tsx`, `use-debounce.ts`); file các tầng server có hậu tố theo tầng (`card.service.ts`, `card.repository.ts`).

### Tiếng Việt và tiếng Anh

Nút **VI | EN** trên header (cửa hàng và trang quản trị) đổi ngôn ngữ của cả web, kể cả câu lỗi server trả về. Lựa chọn nhớ trong cookie `lang` một năm; khách vào lần đầu luôn thấy tiếng Việt. Đường dẫn giống nhau ở hai ngôn ngữ (`/cards`), nên Google chỉ thấy bản tiếng Việt.

| Cần câu chữ ở | Lấy bằng |
| --- | --- |
| Component thường (server hoặc client), hooks | `const t = useMessages()` từ `"#i18n"` (quản trị: `useAdminMessages()`) |
| Server Component `async`, `generateMetadata` | `const t = await getMessages()` từ `@/i18n/server` (quản trị: `getAdminMessages()`) |
| Service, `models/dto` | Không biết người dùng xem tiếng gì: trả về hàm `(t) => t.order.emptyCart` (kiểu `ErrorText`) |
| API (controller, route handler) | `errorResponse((t) => t.saveFailed, 500)` từ `@/lib/error-response` |

- **Thêm câu mới:** ghi vào `i18n/vi/shop.ts` (quản trị: `admin.ts`, lỗi server: `errors.ts`) rồi vào file cùng tên trong `i18n/en/`. Thiếu bản tiếng Anh thì TypeScript báo lỗi; viết thẳng chữ có dấu trong component thì `npm run lint` báo lỗi. Câu có số liệu viết thành hàm: ``(count) => `Còn ${count}` ``.
- **Tiền và ngày:** `t.format.vnd(3500000)` ra `3.500.000đ` hoặc `₫3,500,000`; ngày, tháng, phần trăm cũng nằm trong `t.format` (`i18n/format.ts`).
- **Dữ liệu trong database không dịch:** tên sản phẩm, tên set, địa chỉ, lý do và ghi chú do người nhập. Ngoại lệ: tên loại phụ kiện (dịch theo mã, `productTypeNames` trong `i18n/en/shop.ts`) và ghi chú hệ thống tự soạn (`lib/auto-notes.ts`; đổi câu ở đó hoặc trong file SQL thì sửa cả hai).
- **Email** xác nhận tài khoản, đặt lại mật khẩu do Supabase gửi: đổi chữ trong Dashboard > Authentication > Email Templates.
- **Thêm ngôn ngữ khác:** thêm mã vào `LOCALES` (`i18n/config.ts`), chạy `npx tsc --noEmit` rồi bổ sung ở những chỗ nó báo thiếu; chép thư mục `i18n/en/` để dịch, xem lại `i18n/format.ts`.

### Dữ liệu sản phẩm

Dữ liệu mẫu nằm trong `sql/seed.sql`: 4 game, 34 set, 135 sản phẩm (88 thẻ lẻ, 15 slab, 18 hàng seal, 14 phụ kiện), 205 listing, lịch sử giá 6 tháng, 35 đơn mẫu (khách vãng lai, có lịch sử đơn và sổ kho khớp tồn kho). Giá và hình vẫn là dữ liệu mẫu.

| Bảng | Là gì trên web |
| --- | --- |
| `products` | Một trang sản phẩm (`id` là slug trên URL, vd. `pkm-sv08-238`). Thẻ lẻ trỏ tới `cards`, hàng seal / phụ kiện trỏ tới `product_types` |
| `listings` | Từng lựa chọn mua của sản phẩm: mỗi tình trạng (NM, LP...) của thẻ lẻ một dòng; slab, hàng seal, phụ kiện một dòng (`condition` NULL). Giữ giá, `stock`, `reserved` |
| `price_history` | Giá theo tháng (biểu đồ giá, "giá biến động") |
| `card_sets.release_date` | Sau hôm nay thì sản phẩm của set hiện là pre-order |
| `product_types` | Thẻ lẻ / slab / loại hộp seal (Booster Box, ETB...) / nhóm phụ kiện (mã quyết định hình vẽ tạm) |

Thêm sản phẩm: thêm dòng `products` + `listings` (và `cards` nếu là thẻ lẻ) trong SQL Editor hoặc Table Editor. Web thấy sau tối đa khoảng 1 giờ (cache danh mục), hoặc ngay khi khởi động lại dev server.

### Tài khoản (đăng nhập, đăng ký)

Đã nối Supabase Auth (`hooks/use-auth.ts`, client trình duyệt):

| Đường dẫn | Làm gì |
| --- | --- |
| `/login` | Email + mật khẩu, số điện thoại + mã OTP, Google, Facebook. Có `?next=` để quay lại trang đang xem (chỉ nhận đường dẫn nội bộ) |
| `/signup` | Gửi `full_name`, `phone`, `marketing_opt_in` vào `options.data`; trigger `handle_new_user` tạo profile (vai trò luôn `customer`) |
| `/forgot-password` → `/reset-password` | Gửi email đặt lại mật khẩu, đặt mật khẩu mới |
| `/auth/callback` | Supabase chuyển về sau đăng nhập Google / Facebook hoặc bấm link email (đổi `code` lấy phiên) |
| `/auth/confirm` | Link email dạng `token_hash` (xác minh tài khoản, đặt lại mật khẩu), dùng khi đổi mẫu email như dưới |
| `/auth/signout` | POST: đăng xuất |
| `/account/orders` | Đơn của tài khoản đang đăng nhập |

Header: đã đăng nhập thì nút tài khoản thành menu (Đơn của tôi, Tra cứu đơn, Trang quản trị nếu là nhân viên, Đăng xuất); nút "Quản trị" chỉ hiện với nhân viên. Hai phần này đọc cookie nên nằm trong `<Suspense>`, phần còn lại của trang vẫn prerender.

**Cấu hình trong Supabase Dashboard** (Authentication):

1. **URL Configuration**: Site URL = URL web (dev `http://localhost:3000`, chạy thật là domain). Redirect URLs thêm `http://localhost:3000/**` và `https://<domain>/**` (thử trên điện thoại qua LAN thì thêm `http://192.168.x.x:3000/**`).
2. **Email Templates** (nên đổi; mẫu mặc định vẫn chạy nhưng link phải mở trên đúng trình duyệt đã gửi yêu cầu):
   - Reset Password: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password`
   - Confirm signup: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/`
3. **Providers**: Email bật ("Confirm email" bật hay tắt đều được). Google / Facebook: bật, dán Client ID / Secret; callback URL khai bên Google / Facebook là `https://<project-ref>.supabase.co/auth/v1/callback`. Phone: bật và chọn nhà cung cấp SMS (Twilio, Vonage...), không thì người dùng thấy "chưa bật cách đăng nhập này".
4. **SMTP riêng** trước khi chạy thật: email mặc định của Supabase chỉ gửi tới thành viên project và giới hạn rất ít email mỗi giờ.

Chưa có: trang hồ sơ / sổ địa chỉ / đổi mật khẩu khi đang đăng nhập (tạm thời mở `/reset-password`), trang chi tiết đơn cho tài khoản ("Theo dõi đơn" mở trang tra cứu với mã đã điền sẵn).

### Đơn hàng

Phía khách:
- `/checkout`: nút "Đặt hàng" gọi `POST /api/orders` (không cần đăng nhập; đã đăng nhập thì đơn gắn với tài khoản). Server lấy giá từ database, tính phí ship và bảo hiểm, gọi hàm `place_order` (giữ hàng trong cùng transaction). Giá trong giỏ đã cũ thì server từ chối, trả kèm giá mới, giỏ tự cập nhật để khách xem lại tổng tiền rồi đặt lại. Hết hàng / không đủ hàng / ngừng bán báo rõ tên sản phẩm.
- `/checkout/success?code=...`: trang đặt hàng thành công (mở bằng mã đơn nên không hiện thông tin người nhận). Xem thử với đơn mẫu: `/checkout/success?code=CV261210-034`.
- `/orders`: tra cứu đơn bằng mã đơn + số điện thoại người nhận (`POST /api/orders/lookup`; số điện thoại bị che, không hiện địa chỉ). Chưa giới hạn số lần thử: nên thêm trước khi chạy thật.
- `/account/orders`: đơn của tài khoản đang đăng nhập.

Phía shop:
- `/admin/orders`: tab theo trạng thái (Chờ xác nhận → Đang đóng gói → Đang giao → Đã giao, Đã hủy, Hoàn trả); tìm theo mã đơn, tên, số điện thoại, mã vận đơn; lọc theo thanh toán và vận chuyển.
- `/admin/orders/[mã]`: sản phẩm cần lấy (ghi rõ tình trạng / điểm grade), người nhận, thu hộ COD, mã vận đơn, lịch sử đơn và thao tác xử lý. Thao tác gọi `PATCH /api/admin/orders/[mã]` (đổi trạng thái) và `PATCH /api/admin/orders/[mã]/payment` (đã nhận tiền / đã hoàn tiền), lưu thật qua hàm SQL.
- `/admin/orders/[mã]/packing-slip`: phiếu đóng gói để in.

| Bước | Tồn kho |
| --- | --- |
| Đặt đơn (Chờ xác nhận) | `reserved` += số lượng (giữ hàng, chưa trừ kho) |
| Xác nhận → Đang đóng gói | `stock` -= số lượng, `reserved` -= số lượng, ghi `inventory_transactions` loại `sale` |
| Đang đóng gói → Đang giao | Bắt buộc mã vận đơn |
| Đang giao → Đã giao | Đơn COD tự chuyển "đã thanh toán" |
| Hủy khi chờ xác nhận | `reserved` -= số lượng |
| Hủy khi đóng gói / Hoàn trả | `stock` += số lượng, ghi loại `return` |

### Trang quản trị (`/admin`)

- `/admin` chuyển tới `/admin/orders` (mục Đơn hàng ở trên).
- `/admin/users`: quản lý người dùng. Có ô thống kê (bấm để lọc nhanh), tìm theo tên không dấu, email hoặc số điện thoại, lọc vai trò và trạng thái, sắp xếp, phân trang.
- `/admin/users/[id]`: chi tiết người dùng (kèm danh sách đơn của người đó), có thao tác đổi vai trò, khóa / mở khóa, gửi email đặt lại mật khẩu.
  - Đổi vai trò: chỉ quản trị. Không tự đổi vai trò của mình, không hạ quyền quản trị cuối cùng.
  - Khóa / mở khóa: nhân viên và quản trị (dùng cơ chế ban của Supabase Auth). Không tự khóa mình, nhân viên không khóa được quản trị. Người bị khóa vẫn dùng được phiên đang mở tới khi token hết hạn (mặc định ≤ 1 giờ).
  - Người dùng lấy từ view `user_overview`; đơn mẫu trong seed là khách vãng lai nên danh sách chỉ có các tài khoản bạn tạo.
- Mở từ nút "Quản trị" trên header (màn từ 768px) hoặc link "Trang quản trị" ở chân trang.
- Layout riêng `layouts/admin-layout.tsx`, route group `app/(admin)/`.
- **Chỉ nhân viên / quản trị vào được.** Chặn ở 3 lớp: layout quản trị gọi `requireStaff()` (chưa đăng nhập → trang đăng nhập rồi quay lại; không phải nhân viên → 404), các hàm đọc dữ liệu quản trị trong service tự gọi `requireStaff()` lần nữa, và mọi API `/api/admin/**` gọi `assertStaff()` / `assertAdmin()` (401 / 403). Nút "Quản trị" chỉ hiện với nhân viên, nhưng ẩn nút không thay được các lớp trên.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `src/app/(shop)/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
