# Card Vault

Cửa hàng bán thẻ bài sưu tầm (Pokémon, One Piece, Yu-Gi-Oh!, Magic) xây bằng Next.js 16 và Supabase.
Bản thiết kế: [`docs/thiet-ke-ung-dung.md`](docs/thiet-ke-ung-dung.md).

## Tính năng

**Cửa hàng**

- Danh mục theo game và set, bộ lọc: độ hiếm, tình trạng (NM/LP/MP/HP/DMG), ngôn ngữ, finish, khoảng giá, còn hàng.
- Tìm kiếm không dấu, gõ sai vẫn tìm được (`pikachuu`, `lufy`).
- Trang lá bài có các phiên bản (tình trạng × ngôn ngữ × finish), mỗi phiên bản có giá và tồn kho riêng.
- Thẻ đã chấm điểm PSA/BGS/CGC, hàng nguyên seal, phụ kiện.
- Giỏ hàng giữ hàng 15 phút, không bán quá tồn kho khi nhiều người mua cùng lúc.
- Khách mua không cần tài khoản. Khi đăng nhập, giỏ hàng và đơn đã đặt được chuyển sang tài khoản.
- Thanh toán khi nhận hàng (COD), chuyển khoản VietQR, VNPay. Phí ship tính qua GHN, hoặc phí cố định nếu chưa cấu hình GHN.
- Địa chỉ 2 cấp (tỉnh → phường/xã) theo đơn vị hành chính từ 1/7/2025.
- Đăng nhập bằng email, OTP điện thoại hoặc Google.
- Tài khoản: đơn hàng, hủy đơn, sổ địa chỉ. Tra cứu đơn bằng mã đơn và số điện thoại.

**Quản trị (`/admin`)**

- Tổng quan doanh thu, xử lý đơn (xác nhận chuyển khoản, đóng gói, vận đơn GHN, hủy, hoàn tiền, in phiếu).
- Tồn kho sửa ngay trên bảng; danh mục, thẻ grade, tải ảnh.
- Nhập CSV có xem trước và báo lỗi từng dòng; nhập cả set từ Pokémon TCG API.
- Mã giảm giá, phân quyền nhân viên, nhật ký thao tác, báo cáo, xuất CSV đơn hàng.

## Chạy trên máy

Cần: Node.js 22 trở lên, Docker.

1. Cài thư viện và tạo file môi trường:

   ```bash
   npm ci
   ```

   ```bash
   cp .env.example .env.local
   ```

2. Khởi động Supabase local:

   ```bash
   npm run db:start
   ```

   Lệnh in ra `Publishable key` và `Secret key`. Điền chúng vào `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` và `SUPABASE_SECRET_KEY` trong `.env.local`.

   Mạng không tải được image từ `ghcr.io` thì lấy từ Docker Hub:

   ```bash
   SUPABASE_INTERNAL_IMAGE_REGISTRY=docker.io npm run db:start
   ```

3. Tạo bảng và dữ liệu mẫu, rồi chạy web:

   ```bash
   npm run db:reset
   ```

   ```bash
   npm run dev
   ```

   Mở http://localhost:3000. Supabase Studio ở http://127.0.0.1:54323.

Chạy web trong Docker thay cho bước `npm run dev` (Supabase vẫn chạy bằng CLI):

```bash
docker compose up --build
```

### Tài khoản mẫu

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Quản trị | `admin@cardvault.test` | `password123` |
| Khách hàng | `customer@cardvault.test` | `password123` |

OTP điện thoại khi chạy local: số `0900000001`, mã `123456`. Mã giảm giá mẫu: `WELCOME10`, `GIAM50K`.

## Cấu hình

Xem chú thích trong [`.env.example`](.env.example). Biến nào bỏ trống thì tính năng đó tắt:

| Nhóm | Biến | Khi bỏ trống |
| --- | --- | --- |
| VNPay | `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET` | Không hiện lựa chọn VNPay |
| VietQR | `VIETQR_BANK_ID`, `VIETQR_ACCOUNT_NO`, `VIETQR_ACCOUNT_NAME` | Không hiện chuyển khoản |
| GHN | `GHN_TOKEN`, `GHN_SHOP_ID`, `GHN_FROM_DISTRICT_ID` | Phí ship cố định `SHIPPING_FLAT_FEE`, chọn địa chỉ từ danh sách 34 tỉnh |
| Email | `RESEND_API_KEY`, `EMAIL_FROM` | Chỉ ghi log, không gửi email |
| Chống bot | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Không hiện Turnstile khi đặt hàng |
| Google | `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true` | Ẩn nút Google (cần bật provider trong Supabase) |

**VNPay**: khai báo IPN URL `https://<tên miền>/api/webhooks/vnpay` trong trang quản lý merchant. Chỉ IPN mới đổi trạng thái đơn sang đã thanh toán; trang khách được chuyển về chỉ để hiển thị.

**Cron**: hủy đơn chưa thanh toán quá 30 phút và trả hàng giữ quá 15 phút về kho. Supabase có `pg_cron` thì chạy mỗi phút trong database. Ngoài ra `vercel.json` gọi `/api/cron/expire-orders` mỗi 5 phút, cần biến `CRON_SECRET`.

## Kiểm thử

| Lệnh | Nội dung |
| --- | --- |
| `npm run typecheck` | Kiểm tra kiểu TypeScript |
| `npm run lint` | ESLint |
| `npm test` | Vitest: chữ ký VNPay, IPN, validator, định dạng, bộ lọc URL, rate limit |
| `npm run test:db` | pgTAP: RLS, giữ hàng và đặt đơn, quyền các hàm quản trị |
| `scripts/test-oversell.sh` | 50 người cùng giữ một món còn 5 cái: đúng 5 người giữ được |
| `npm run e2e` | Playwright: mua COD, giỏ hàng, chuyển giỏ khi đăng nhập, xử lý đơn ở admin (máy tính và điện thoại) |

Test e2e và test database ghi vào database local. Chạy `npm run db:reset` trước để có dữ liệu mẫu sạch.

## Cấu trúc

```
app/(shop)/       Trang cửa hàng: danh mục, lá bài, giỏ, checkout, tài khoản, tra cứu đơn, chính sách
app/admin/        Khu quản trị
app/api/          Gợi ý tìm kiếm, IPN VNPay, cron
lib/              Truy vấn danh mục (có cache), server actions, thanh toán, vận chuyển, validator
components/       Giao diện theo phong cách Tech Grid
supabase/         Migration, seed, test pgTAP
tests/            Vitest (unit) và Playwright (e2e)
proxy.ts          Làm mới phiên đăng nhập, chặn /account và /admin khi chưa đăng nhập
```

Quyền truy cập dữ liệu nằm ở database: mọi bảng bật RLS. Thao tác trừ kho, đặt đơn và nhận tiền chạy trong hàm Postgres, nên trình duyệt không tự sửa được giá hay tồn kho.
