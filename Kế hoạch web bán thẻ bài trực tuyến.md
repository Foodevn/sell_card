# Kế hoạch web bán thẻ bài trực tuyến

Dec 9, 2026 · @hp

## Tổng quan

Dự án là một web bán thẻ bài sưu tầm (Pokémon, One Piece, Yu-Gi-Oh!, Magic…). Web được xây bằng Next.js + Supabase, giao diện theo phong cách Tech Grid, và ra mắt theo 3 giai đoạn, bắt đầu từ một MVP trong 1–3 tháng.

| Hạng mục | Lựa chọn |
| --- | --- |
| Sản phẩm | Thẻ lẻ, hàng nguyên seal, thẻ đã chấm điểm, phụ kiện |
| Khách hàng chính | Người chơi và người sưu tầm tại Việt Nam, chủ yếu mua trên điện thoại |
| Giao diện | Tech Grid: nền xám, lưới kẻ mảnh, font pixel/monospace, màu nhấn cam |
| Công nghệ | Next.js (Vercel) + Supabase (Postgres, Auth, Storage), region Singapore |
| Thanh toán | COD, VietQR, VNPay, MoMo, ZaloPay |
| Vận chuyển | GHN, GHTK, Viettel Post |

Trang mẫu giao diện: [Card Vault mẫu](https://claude.ai/artifact/UES93FKw2E2Qqgubo1cotD).

## Tính năng

Phần danh mục quan trọng nhất, vì mỗi lá bài có nhiều thuộc tính và mỗi tình trạng thẻ có giá riêng.

### Danh mục sản phẩm

- **Loại sản phẩm:** thẻ lẻ (singles), hàng nguyên seal (booster box, pack, ETB), thẻ đã chấm điểm (PSA, BGS, CGC), phụ kiện (sleeve, binder, toploader, playmat).
- **Thuộc tính lá bài:** game, set, số thứ tự, độ hiếm, ngôn ngữ (EN/JP/VN/CN), thường / holo / reverse holo, 1st Edition.
- **Tình trạng:** NM, LP, MP, HP, Damaged. Mỗi tình trạng có giá và tồn kho riêng.
- **Thẻ đã grade:** hãng chấm, điểm, số chứng nhận, ảnh thật hai mặt.
- **Lọc và tìm kiếm:** theo game, set, độ hiếm, ngôn ngữ, tình trạng, khoảng giá; tìm gần đúng khi gõ sai chính tả, có gợi ý tự động.
- **Trang chi tiết:** ảnh lớn phóng to được, biểu đồ lịch sử giá, các phiên bản khác của cùng lá.

### Mua hàng và thanh toán

- Giỏ hàng, wishlist, báo khi có hàng lại.
- Thanh toán COD, VietQR, VNPay, MoMo, ZaloPay; thêm thẻ quốc tế hoặc PayPal nếu bán ra nước ngoài.
- Kết nối GHN, GHTK, Viettel Post để tính phí và theo dõi đơn; tùy chọn đóng gói bảo vệ và bảo hiểm cho đơn giá trị cao.
- Pre-order cho set sắp ra mắt.
- Mã giảm giá; giới hạn số lượng mỗi khách khi mở bán set hot.

### Tài khoản người dùng

- Đăng nhập bằng email, OTP số điện thoại, Google hoặc Facebook.
- Lịch sử đơn hàng, sổ địa chỉ, theo dõi vận đơn.
- Bộ sưu tập cá nhân: ghi lại thẻ đang có và tổng giá trị.
- Tích điểm và phân hạng thành viên.

### Tính năng nâng cao

- Marketplace C2C: người dùng tự đăng bán, web giữ tiền trung gian và thu hoa hồng.
- Đấu giá cho thẻ hiếm hoặc đã grade.
- Thu mua / đổi thẻ (buylist), trả tiền hoặc tín dụng mua hàng.
- Livestream mở pack, mở pack hộ khách.
- Kiểm định thẻ thật/giả, dịch vụ gửi thẻ đi grade hộ.
- Tin tức, lịch giải đấu, hướng dẫn chơi và xây deck.

### Trang quản trị

- Quản lý sản phẩm, nhập hàng loạt bằng CSV/Excel, tồn kho theo từng tình trạng.
- Cập nhật giá tham khảo từ TCGplayer, Cardmarket, PriceCharting; dữ liệu thẻ Pokémon từ Pokémon TCG API.
- Quản lý đơn, đổi trả, hoàn tiền.
- Báo cáo doanh thu, hàng bán chạy, hàng tồn lâu.
- Phân quyền nhân viên, ghi log thao tác.

### Bảo mật và pháp lý

- HTTPS, chống bot gom hàng khi mở bán, sao lưu dữ liệu.
- Đăng ký hoặc thông báo website thương mại điện tử với Bộ Công Thương; có chính sách đổi trả, bảo mật, vận chuyển.
- Không dùng logo hay tên Pokémon làm tên miền hoặc nhận diện thương hiệu; chỉ dùng tên sản phẩm để mô tả hàng.
- Chat hỗ trợ qua Zalo hoặc Messenger.

## Lộ trình

&#91;embedded content: lộ trình · 3 giai đoạn\]

MVP tập trung vào việc bán được hàng; các tính năng giữ chân khách và mở rộng mô hình chỉ làm khi web đã chạy ổn.

## Thiết kế: phong cách Tech Grid

Tech Grid được dùng mạnh ở trang chủ để tạo thương hiệu, và giảm dần ở những trang khách cần mua nhanh.

Đặc trưng: nền xám nhạt, đường lưới mảnh chia trang thành ô, font monospace hoặc pixel to bản, một màu nhấn duy nhất, ô vuông đánh dấu góc và khung ngắm.

### Vì sao hợp với shop thẻ

- Lưới ô vuông trông như tủ trưng bày, đúng tinh thần sưu tầm.
- Nền xám trung tính giúp màu lá bài nổi bật.
- Khung ngắm hợp để đóng khung thẻ hiếm, thẻ đã grade.
- Font monospace hiển thị thông số thẻ như nhãn của hãng chấm điểm, ví dụ `SV08 · 238/191 · NM · PSA 10`.

### Cần cẩn thận

- Font pixel khó đọc và thường thiếu dấu tiếng Việt: chỉ dùng cho tiêu đề tiếng Anh.
- Quá nhiều đường lưới gây rối khi có hàng trăm thẻ: làm nhạt ở trang danh mục.
- Ảnh lá bài thật là nhân vật chính, ảnh 3D chỉ để tạo không khí.
- Trên điện thoại gom còn 1–2 cột, lược bớt chi tiết trang trí.

### Áp dụng theo từng trang

| Trang | Mức độ | Cách làm |
| --- | --- | --- |
| Trang chủ | Mạnh | Tiêu đề lớn font pixel, lưới bento, thẻ nổi bật trong khung ngắm, dải các game chạy ngang |
| Danh sách | Nhẹ | Nền xám, lưới mảnh, nhãn monospace cho mã set và tình trạng; tên và giá dùng sans-serif |
| Chi tiết thẻ | Vừa | Ảnh lớn trong khung ngắm, hiệu ứng holo khi rê chuột, bảng thông số kiểu phiếu kỹ thuật |
| Giỏ hàng, thanh toán | Tối thiểu | Bỏ gần hết trang trí, chỉ giữ màu nhấn và font |

### Màu và font

| Vai trò | Giá trị |
| --- | --- |
| Nền | `#E9E9E9` |
| Đường lưới | `#CFCFCF` |
| Chữ | `#111111` |
| Màu nhấn | `#FF6B1A` (có thể đổi sang vàng) |
| Font tiêu đề | Silkscreen, Space Grotesk hoặc Departure Mono |
| Font thông số | JetBrains Mono hoặc IBM Plex Mono |
| Font nội dung | Be Vietnam Pro |

## Nguyên tắc giao diện dễ dùng

- **Lưới sản phẩm:** giữ đúng tỷ lệ lá bài (dọc 5:7); máy tính 4–6 thẻ mỗi hàng, điện thoại 2 thẻ. Dưới thẻ chỉ ghi tên, set, tình trạng, giá.
- **Phân cấp thông tin:** giá đậm và lớn nhất; tình trạng và độ hiếm là nhãn màu nhỏ.
- **Bộ lọc:** cột cố định bên trái trên máy tính, bảng trượt từ dưới lên trên điện thoại; bộ lọc đang chọn hiện thành chip có nút X.
- **Màu trạng thái:** xanh lá còn hàng, đỏ hết hàng, cam pre-order; mỗi game một màu nhận diện nhỏ.
- **Mobile-first:** thanh tìm kiếm luôn hiện ở trên, nút giỏ hàng cố định, vùng bấm đủ lớn.
- **Tạo niềm tin:** ảnh chụp thật, huy hiệu hàng chính hãng và đóng gói bảo vệ, đánh giá thật của khách, chính sách đổi trả rõ ràng.
- **Tốc độ:** ảnh WebP/AVIF, lazy-load.

Web tham khảo: TCGplayer, Cardmarket (bộ lọc), Collectr (app bộ sưu tập), PriceCharting (biểu đồ giá).

## Kỹ thuật: Next.js + Supabase

Next.js + Supabase đủ cho cả MVP lẫn khi web đã có lượng khách khá. Hai việc cần làm kỹ ngay từ đầu là bảng `listings` và phần trừ tồn kho.

### Phân vai công nghệ

| Tính năng | Công nghệ |
| --- | --- |
| Danh mục, bộ lọc, trang sản phẩm | Next.js App Router, Server Components |
| Cơ sở dữ liệu | Supabase Postgres |
| Đăng nhập | Supabase Auth (email, OTP, Google) |
| Ảnh thẻ | Supabase Storage hoặc Cloudinary |
| Phân quyền | Row Level Security (RLS) |
| Tồn kho trực tiếp, đếm ngược | Supabase Realtime |
| Webhook thanh toán | Next.js Route Handlers |
| Trang admin | Khu `/admin` trong app Next.js |
| Hosting | Vercel + Supabase cloud, region Singapore |
| Thư viện kèm | Tailwind CSS, shadcn/ui, React Hook Form, Zod, Zustand, Resend |

### Cấu trúc dữ liệu

1. `games` → `sets` → `cards`: thông tin chung của lá bài (tên, số thứ tự, độ hiếm, ảnh).
2. `listings`: mỗi phiên bản có thể bán của một lá (tình trạng, ngôn ngữ, holo, giá, tồn kho).
3. `graded_items`: mỗi thẻ đã grade là một bản ghi riêng, có số chứng nhận và ảnh.
4. `orders`, `order_items`, `payments`, `profiles`, `addresses`, `wishlists`.

### Những chỗ cần cẩn thận

- **Chống bán vượt tồn kho:** trừ kho bằng một hàm Postgres (gọi qua `rpc`) trong cùng giao dịch; giữ hàng trong giỏ 10–15 phút.
- **Bật RLS cho mọi bảng:** khóa `anon` lộ ra trình duyệt; khóa `service_role` chỉ dùng ở server.
- **Webhook thanh toán:** chỉ đánh dấu đã thanh toán khi nhận IPN và đã kiểm tra chữ ký.
- **Tìm kiếm tiếng Việt:** Postgres full-text + `unaccent` + `pg_trgm` cho giai đoạn đầu; Meilisearch hoặc Algolia khi có hàng chục nghìn sản phẩm.
- **Gói miễn phí của Supabase:** chỉ dùng để phát triển vì có giới hạn và có thể bị tạm dừng; khi chạy thật nên dùng gói trả phí có sao lưu.
- **Ảnh:** dùng `next/image` hoặc dịch vụ tạo nhiều kích thước ảnh.

## Môi trường dev bằng Docker

Cả nhóm dev trên cùng một môi trường: Next.js chạy trong container Node 24, Supabase chạy local bằng Supabase CLI. Schema, migration và dữ liệu mẫu nằm trong repo, nên ai clone về cũng có database giống nhau. Phần này mới là thiết kế, chưa triển khai.

### Thành phần

| Thành phần | Chạy bằng | Địa chỉ |
| --- | --- | --- |
| Next.js dev server | Container `web` (compose.yaml) | localhost:3000 |
| Supabase API | Supabase CLI | 127.0.0.1:54321 |
| Supabase Studio | Supabase CLI | 127.0.0.1:54323 |
| Postgres | Supabase CLI | 127.0.0.1:54322 |
| Mailpit (xem email OTP khi dev) | Supabase CLI | 127.0.0.1:54324 |

Mỗi thành viên chỉ cần cài Docker, Node.js (để chạy `npx supabase`) và Git.

### File cần có trong repo

- `Dockerfile.dev`: image Node 24 cho dev, chạy `next dev -H 0.0.0.0`.
- `compose.yaml`: service `web`, mount code vào container, `node_modules` và `.next` để trong volume riêng, bật `WATCHPACK_POLLING` cho hot reload.
- `.env.example`: mẫu biến môi trường; mỗi người copy thành `.env.local`, không commit.
- `supabase/`: `config.toml`, `migrations/`, `seed.sql`.
- `lib/supabase/client.ts` và `server.ts`: hai Supabase client dùng chung một tên cookie.
- `.devcontainer/devcontainer.json`: cho ai dùng VS Code (không bắt buộc).

### Quy trình

1. Clone repo, chạy `npm install`.
2. `npm run db:start` để bật Supabase; lấy key từ `npx supabase status` điền vào `.env.local`.
3. `docker compose up --build` để bật Next.js.
4. Cài package mới bằng `docker compose exec web npm install <tên>`.
5. Đổi database bằng file migration (`npm run db:migration <tên>`), dựng lại bằng `npm run db:reset`.

### Quy tắc nhóm

- Mọi thay đổi database phải là file migration, không sửa tay trong Studio.
- Dữ liệu mẫu (game, set, thẻ, tài khoản test) để trong `supabase/seed.sql`.
- Commit `package-lock.json`; không commit `.env.local`.

### Lưu ý kỹ thuật

- Trình duyệt gọi Supabase qua `127.0.0.1:54321`, còn server trong container phải gọi qua `host.docker.internal:54321` (biến `SUPABASE_INTERNAL_URL`). Trên Linux cần thêm `extra_hosts: host-gateway`.
- `@supabase/ssr` đặt tên cookie theo hostname, nên hai client phải dùng chung `cookieOptions.name` cố định; nếu không, server sẽ không thấy người dùng đã đăng nhập.
- Trên production (Vercel) không đặt `SUPABASE_INTERNAL_URL`; code tự dùng `NEXT_PUBLIC_SUPABASE_URL`.

## Bước tiếp theo

- [ ] Chốt tên shop và màu nhấn (cam hoặc vàng)
- [ ] Viết file SQL: các bảng, chính sách RLS, hàm trừ tồn kho
- [ ] Dựng khung Next.js + Supabase, chuyển giao diện mẫu sang Tailwind
- [ ] Chọn cổng thanh toán và đơn vị vận chuyển để đăng ký tài khoản merchant
- [ ] Đăng ký website thương mại điện tử với Bộ Công Thương trước khi ra mắt
