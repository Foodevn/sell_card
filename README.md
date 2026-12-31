# Card Vault

Web bán và quản lý thẻ bài sưu tầm (Pokémon, One Piece, Yu-Gi-Oh!, Magic). Thiết kế và kế hoạch: [docs/spec.md](docs/spec.md).

| Thư mục | Là gì |
| --- | --- |
| `client/` | Giao diện: React 19, Vite, React Router, Tailwind CSS |
| `server/` | API: Node.js, Express 5, MySQL |
| `shared/` | Phần dùng chung: hằng số, kiểu dữ liệu, kiểm tra dữ liệu nhập, câu chữ Việt / Anh |
| `sell_card_web/`, `sql/` | Bản cũ (Next.js + Supabase), giữ để đối chiếu |

## Chạy trên máy

Cần Node.js 22.12 trở lên và MySQL 8.0.16 trở lên.

1. Tạo database và tài khoản (chạy trong MySQL bằng tài khoản root):

   ```sql
   CREATE DATABASE sell_card CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;
   CREATE USER 'sell_card'@'localhost' IDENTIFIED BY 'sell_card';
   GRANT ALL ON sell_card.* TO 'sell_card'@'localhost';
   GRANT ALL ON sell_card_test.* TO 'sell_card'@'localhost';
   ```

2. Cài package, tạo bảng, thêm dữ liệu mẫu, tạo tài khoản quản trị (mật khẩu in ra màn hình một lần):

   ```bash
   npm install
   npm run db:init
   npm run db:seed
   npm run admin:create -- ten@example.com
   ```

3. Chạy cả client và server, rồi mở http://localhost:5173:

   ```bash
   npm run dev
   ```

Với tên và mật khẩu MySQL như trên thì chưa cần file cấu hình. Muốn đổi thì copy `server/.env.example` thành `server/.env`.
Chưa cấu hình `SMTP_URL` thì email (xác minh tài khoản, đặt lại mật khẩu) in ra màn hình đang chạy `npm run dev`: bấm link ở đó.

## Chạy bằng Docker

Có sẵn MySQL và Mailpit (hộp thư giả, xem ở http://localhost:8025). Container `app` chỉ cung cấp Node.js, không tự cài package hay tự chạy app:

```bash
docker compose up -d --build
docker compose exec app npm install
docker compose exec app npm run db:init
docker compose exec app npm run db:seed
docker compose exec app npm run admin:create -- ten@example.com
docker compose exec app npm run dev
```

- Mở http://localhost:5173. Máy đã có MySQL ở cổng 3306 thì đặt `DB_PORT=3307` (cổng web: `APP_PORT`, hộp thư: `MAIL_PORT`) trong file `.env` ở thư mục gốc.
- Hot reload dò file mỗi giây vì Docker Desktop trên Windows / macOS không báo file vừa sửa. Chạy trên Linux hoặc WSL2 thì tắt bằng `WATCH_POLL_INTERVAL_MS=0` và `CHOKIDAR_USEPOLLING=false`.
- `docker compose down` tắt và giữ dữ liệu; `docker compose down -v` **xóa cả database**.

## Các lệnh

| Lệnh | Làm gì |
| --- | --- |
| `npm run dev` | Chạy client (cổng 5173) và server (cổng 4000), sửa file là thấy ngay |
| `npm run build` rồi `npm start` | Bản chạy thật: server phục vụ cả API lẫn trang web ở một cổng |
| `npm test` | Test server trên database `sell_card_test` (tự tạo lại mỗi lần chạy) |
| `npm run typecheck`, `npm run lint` | Kiểm tra kiểu, quy tắc phân tầng, câu chữ viết thẳng trong code |
| `npm run db:init` | Tạo các bảng còn thiếu, không đụng bảng đã có |
| `npm run db:seed` | Thêm dữ liệu mẫu, chỉ khi chưa có sản phẩm nào |
| `npm run db:reset` | **Xóa hết dữ liệu** rồi tạo lại bảng (hỏi xác nhận) |
| `npm run admin:create -- <email>` | Tạo tài khoản quản trị, hoặc nâng tài khoản đã có lên quản trị |

## Đưa lên server thật

1. Copy `server/.env.example` thành `server/.env`, điền `SITE_URL` (địa chỉ `https://...`), `DATABASE_URL`, `APP_SECRET`, `SMTP_URL`, `MAIL_FROM`. Thiếu ba biến đầu thì server không chạy; thiếu `SMTP_URL` thì khách không đăng ký bằng email và không lấy lại mật khẩu được.
2. Đứng sau Nginx, Cloudflare... thì đặt `TRUST_PROXY` đúng số proxy đứng trước, để giới hạn số lần đặt đơn và đăng nhập tính đúng theo từng khách.
3. `npm ci`, `npm run db:init`, `npm run build`, rồi giữ `npm start` luôn chạy (systemd, PM2...). HTTPS do Nginx / Cloudflare lo.
4. Sao lưu đều đặn **cả hai**: database MySQL và thư mục ảnh `server/uploads/`.

Đăng nhập Google / Facebook: tạo ứng dụng ở Google Cloud Console / Meta for Developers, khai báo redirect URI `<SITE_URL>/auth/google/callback` và `<SITE_URL>/auth/facebook/callback`, rồi điền mã và khóa vào `server/.env`. Chưa điền thì nút không hiện.

`db:init` chỉ tạo bảng mới. Khi thêm hoặc đổi cột trên database đang bán thì viết `ALTER TABLE` chạy riêng, đồng thời sửa `server/sql/schema.sql`.

## Cấu trúc

```
client/src/
├── router.tsx        # Mọi đường dẫn của web
├── pages/            # Mỗi file một trang: `loader` tải dữ liệu, `Component` là giao diện
├── layouts/          # Khung trang: main-layout (shop), admin-layout (quản trị)
├── components/       # Component theo tính năng; ui/ là component chung
├── hooks/            # Giỏ hàng, phiên đăng nhập, gọi API từ form
├── i18n/messages.tsx # useMessages(), useAdminMessages()
└── lib/api.ts        # Gọi API, xử lý lỗi khi tải trang

server/
├── sql/              # schema.sql (bảng), seed.sql (dữ liệu mẫu)
├── scripts/          # db:init, db:seed, db:reset, admin:create
├── test/             # Test chạy trên MySQL thật
└── src/
    ├── routes/       # Đường dẫn -> controller; admin.routes.ts chặn người không phải nhân viên
    ├── controllers/  # Nhận request, kiểm tra dữ liệu, trả response
    ├── services/     # Nghiệp vụ của shop
    ├── repositories/ # Nơi DUY NHẤT truy cập database
    ├── middleware/   # Phiên đăng nhập, quyền, chặn lệnh từ web khác, nhận file
    ├── lib/          # Cookie, email, ảnh, trả lỗi...
    ├── db/pool.ts    # Kết nối MySQL, giao dịch
    └── web.ts        # Phục vụ bản build của client, chèn tiêu đề từng trang cho Google / Zalo / Facebook

shared/src/           # constants/, models/ (kiểu dữ liệu, dto/ là dữ liệu vào ra API), i18n/, lib/
```

Import `@shared/...` là thư mục `shared/src`, `@/...` là `client/src`. Tầng nào được import tầng nào do ESLint kiểm tra (`eslint.config.js`).

### Thêm một tính năng mới

1. `shared/`: hằng số, kiểu dữ liệu, `models/dto/` (kiểm tra dữ liệu gửi lên), đường dẫn trong `constants/routes.ts`.
2. `server/`: `repositories` → `services` → `controllers` → `routes`, thêm test trong `test/`.
3. `client/`: `pages/`, khai báo trong `router.tsx`. Trang mới của khách thì thêm cả vào `KNOWN_PATHS` trong `server/src/web.ts`, không thì server trả mã 404.
4. Câu chữ: thêm vào `shared/src/i18n/vi/` rồi file cùng tên trong `i18n/en/` (thiếu bản nào TypeScript báo lỗi). Service và dto không biết người dùng xem tiếng gì nên trả về hàm `(t) => t.order.emptyCart`.

## Cách hoạt động

### Đơn hàng và tồn kho

| Bước | Tồn kho |
| --- | --- |
| Đặt đơn (Chờ xác nhận) | `reserved` += số lượng (giữ hàng, chưa trừ kho) |
| Xác nhận → Đang đóng gói | `stock` và `reserved` -= số lượng, ghi `inventory_transactions` loại `sale` |
| Đang đóng gói → Đang giao | Bắt buộc mã vận đơn |
| Đang giao → Đã giao | Đơn COD tự chuyển "đã thanh toán" |
| Hủy khi chờ xác nhận | `reserved` -= số lượng |
| Hủy khi đóng gói / Hoàn trả | `stock` += số lượng, ghi loại `return` |

- Số bán được = `stock - reserved`. Mỗi thao tác là một giao dịch có khóa dòng, nên nhiều người đặt cùng lúc cũng không bán vượt.
- Giá luôn lấy từ database lúc đặt; giá trong giỏ đã cũ thì đơn bị từ chối kèm giá mới.
- Chống đặt đơn ảo: mỗi IP tối đa 5 đơn / 10 phút và 20 đơn / ngày (nhân viên đặt hộ không tính), mỗi số điện thoại tối đa 3 đơn chờ xác nhận; tra cứu tối đa 20 lần / 10 phút. Database chỉ lưu mã băm của IP.
- Ghi đơn, giá, tồn kho phải qua repository. Sửa thẳng trong MySQL thì tự giữ cho `stock` bằng tổng `inventory_transactions`; web thấy thay đổi sau tối đa 1 phút.

### Tài khoản

- Mật khẩu băm bằng bcrypt. Phiên đăng nhập 30 ngày, nằm trong cookie `httpOnly`; database chỉ giữ mã băm. Đăng ký bằng email phải xác minh trước khi đăng nhập.
- Vai trò `customer`, `staff`, `admin` đọc lại từ database ở mỗi request: khóa tài khoản hay đổi vai trò có hiệu lực ngay. Đặt lại mật khẩu thì đăng xuất mọi thiết bị khác.
- `/api/admin/**` chỉ cho nhân viên và quản trị; đổi vai trò chỉ quản trị làm được.
- Chưa có: đăng nhập bằng mã OTP qua SMS (cần dịch vụ gửi SMS), trang hồ sơ / sổ địa chỉ.

### Ảnh sản phẩm

Nhân viên tải ảnh JPG, PNG, WebP tối đa 4 MB ở trang sản phẩm. Server thu nhỏ thành ba cỡ WebP trong `server/uploads/`, trình duyệt tự chọn cỡ vừa đủ. Chưa có ảnh thì web vẽ hình tạm theo màu của sản phẩm.
