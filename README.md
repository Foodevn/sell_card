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

## Kết nối Supabase

Đã cấu hình kết nối tới Supabase cloud, **chưa dùng cho tính năng nào**: chưa có bảng, repositories vẫn đọc dữ liệu mẫu, form tài khoản chưa gọi Supabase Auth.

1. Copy `sell_card_web/.env.example` thành `sell_card_web/.env.local` và điền `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Supabase Dashboard > Project Settings > API Keys). `.env.local` không được commit.
2. Khởi động lại `npm run dev` để Next đọc biến mới.
3. Chưa có `.env.local` thì web vẫn chạy bằng dữ liệu mẫu; chỉ khi gọi `createClient()` mới báo lỗi thiếu cấu hình.

| File | Dùng ở đâu |
| --- | --- |
| `lib/supabase/client.ts` | Client Component, hooks (ví dụ `hooks/use-auth.ts`) |
| `lib/supabase/server.ts` | Repositories, Route Handler, Server Function. Có `import "server-only"`; gọi `cookies()` nên với Cache Components phần dùng nó phải nằm trong `<Suspense>` |
| `lib/supabase/proxy.ts` + `src/proxy.ts` | Chạy trước mỗi request, đổi token hết hạn và ghi lại cookie. Không chặn trang nào |
| `lib/supabase/config.ts` | Đọc biến môi trường, tên cookie phiên cố định `sb-sell-card-auth-token` cho cả client và server |

- Publishable key được phép lộ ra trình duyệt; dữ liệu được bảo vệ bằng RLS. Không đưa secret key (`sb_secret_...`) vào biến `NEXT_PUBLIC_*`.
- `compose.yaml` để trống `SUPABASE_INTERNAL_URL`, nên server trong container gọi thẳng URL cloud. Muốn dùng Supabase local (Supabase CLI) thì đặt `SUPABASE_INTERNAL_URL=http://host.docker.internal:54321` trong file `.env` ở thư mục gốc repo rồi `docker compose up -d`.
- Sửa `compose.yaml` xong phải chạy `docker compose up -d` để tạo lại container (dev server đang chạy sẽ dừng, chạy lại `docker compose exec web npm run dev`).

## Cấu trúc thư mục `sell_card_web/src`

```
src/
├── app/                    # CHỈ routing của Next.js: page, layout, route handler
│   ├── layout.tsx          #   root layout: <html>, <body>, font, CSS toàn cục
│   ├── (shop)/             #   route group cho phần shop (không hiện trên URL)
│   │   ├── layout.tsx      #     gắn layouts/main-layout.tsx
│   │   └── page.tsx        #     trang chủ "/"
│   └── api/cards/          #   GET /api/cards, GET /api/cards/:id → gọi controller
├── controllers/            # Nhận request HTTP, kiểm tra input (DTO), gọi service, trả response
├── services/               # Nghiệp vụ của shop; lấy dữ liệu qua repository, trả về DTO
├── repositories/           # Tầng DUY NHẤT truy cập database (Supabase)
├── models/                 # Kiểu dữ liệu đúng như trong database
│   └── dto/                #   Dữ liệu vào/ra: query, body, response + hàm parse/chuyển đổi
├── constants/              # Hằng số dùng chung: game, tình trạng thẻ, đường dẫn...
├── components/             # Component giao diện, nhận dữ liệu qua props
│   ├── ui/                 #   component chung không có nghiệp vụ (badge, button...)
│   └── card/               #   component theo tính năng (thẻ bài)
├── hooks/                  # React hooks cho Client Component (state, gọi API)
├── layouts/                # Khung trang: header, footer... (main-layout, sau này admin-layout)
├── lib/                    # Hàm tiện ích không thuộc tầng nào (format, validation...)
│   └── supabase/           #   kết nối Supabase: config, client (trình duyệt), server, proxy
└── proxy.ts                # Proxy của Next.js 16 (tên cũ: middleware): làm mới phiên đăng nhập Supabase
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
7. `components/order/`, `hooks/`, `app/(shop)/orders/page.tsx`: giao diện.

Đặt tên file: chữ thường, nối bằng gạch ngang (`card-item.tsx`, `use-debounce.ts`); file các tầng server có hậu tố theo tầng (`card.service.ts`, `card.repository.ts`).

### Dữ liệu mẫu

Supabase đã kết nối nhưng chưa có bảng nên `repositories/card.repository.ts` vẫn đọc dữ liệu mẫu trong bộ nhớ, để ở `repositories/sample-data/` (khoảng 135 sản phẩm):

| File | Nội dung |
| --- | --- |
| `builders.ts` | Hàm dựng: ghi giá NM + tồn kho theo tình trạng + % đổi giá 6 tháng, giá các tình trạng khác và lịch sử giá được suy ra |
| `pokemon.ts`, `one-piece.ts`, `yugioh.ts`, `mtg.ts` | Thẻ lẻ (EN/JP/CN), thẻ đã chấm điểm (PSA/BGS/CGC), hàng nguyên seal, pre-order của từng game |
| `accessories.ts` | Phụ kiện dùng chung (sleeve, toploader, binder, playmat, deck box...) |
| `index.ts` | Gộp tất cả thành `SAMPLE_CARDS` |

Thêm sản phẩm: thêm một dòng vào file của game tương ứng, web tự hiện ở danh mục, bộ lọc, trang chủ và trang chi tiết. Khi có Supabase chỉ cần sửa `card.repository.ts` (dữ liệu mẫu chuyển thành `supabase/seed.sql`).

### Tài khoản (đăng nhập, đăng ký)

Đã có giao diện `/login` (email + mật khẩu, số điện thoại + mã OTP, Google, Facebook), `/signup`, `/forgot-password` và nút "Đăng nhập" trên header. Form kiểm tra dữ liệu ngay trên trình duyệt, nhưng **chưa nối Supabase Auth**: bấm gửi thì form báo "chưa kết nối", không giả vờ thành công.

Khi có Supabase, chỉ cần sửa thân các hàm trong `hooks/use-auth.ts` (ghi chú trong file nói rõ hàm nào gọi API nào của `supabase.auth`); các form không phải đổi.

### Đơn hàng

Phía khách:
- `/orders`: tra cứu đơn bằng mã đơn + số điện thoại người nhận (gọi `POST /api/orders/lookup`, chạy thật trên đơn mẫu; số điện thoại bị che, không hiện địa chỉ).
- `/checkout/success?code=...`: trang đặt hàng thành công (mở bằng mã đơn nên không hiện thông tin người nhận). Xem thử: `/checkout/success?code=CV261210-034`.
- Nút "Đặt hàng" ở `/checkout` gọi `placeOrder` trong `hooks/use-orders.ts`: **chưa nối server** nên vẫn báo lỗi. Khi có API thì form tự chuyển sang trang thành công và xoá giỏ.
- "Đơn hàng của tôi" làm sau khi có đăng nhập thật.

Phía shop:
- `/admin/orders`: tab theo trạng thái (Chờ xác nhận → Đang đóng gói → Đang giao → Đã giao, Đã hủy, Hoàn trả); tìm theo mã đơn, tên, số điện thoại, mã vận đơn; lọc theo thanh toán và vận chuyển.
- `/admin/orders/[mã]`: sản phẩm cần lấy (ghi rõ tình trạng / điểm grade), người nhận, thu hộ COD, mã vận đơn, lịch sử đơn và thao tác xử lý (chưa lưu: `hooks/use-admin-order-actions.ts`).
- `/admin/orders/[mã]/packing-slip`: phiếu đóng gói để in.
- 35 đơn mẫu trong `repositories/sample-data/orders.ts`. Số đơn và tổng chi của người dùng được tính từ các đơn này.

### Trang quản trị (`/admin`)

- `/admin` chuyển tới `/admin/orders` (mục Đơn hàng ở trên).
- `/admin/users`: quản lý người dùng. Có ô thống kê (bấm để lọc nhanh), tìm theo tên không dấu, email hoặc số điện thoại, lọc vai trò và trạng thái, sắp xếp, phân trang.
- `/admin/users/[id]`: chi tiết người dùng (kèm danh sách đơn của người đó), có thao tác đổi vai trò, khóa / mở khóa, gửi email đặt lại mật khẩu.
- Mở từ nút "Quản trị" trên header (màn từ 768px) hoặc link "Trang quản trị" ở chân trang.
- Layout riêng `layouts/admin-layout.tsx`, route group `app/(admin)/`.
- Người dùng là dữ liệu mẫu trong `repositories/sample-data/users.ts`.
- Thao tác **chưa lưu vào database**: `hooks/use-admin-user-actions.ts` trả lỗi "chưa nối". Chưa có đăng nhập nên **ai cũng mở được trang này**. Trước khi chạy thật cần chặn `/admin` ở server, chỉ cho tài khoản nhân viên / quản trị, và kiểm tra lại quyền trong từng API.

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
