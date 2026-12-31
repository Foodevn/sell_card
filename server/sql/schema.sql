-- =====================================================================
--  CSDL WEB BÁN & QUẢN LÝ THẺ BÀI (MySQL 8.0.16+)
--
--  Chạy bằng: npm run db:init   (thư mục gốc của repo)
--  Chỉ tạo bảng còn thiếu, không xóa và không sửa bảng đã có, nên chạy lại nhiều lần được.
--  Dữ liệu mẫu: npm run db:seed (server/sql/seed.sql). Xóa hết làm lại: npm run db:reset.
--
--  Quy ước:
--    * Mọi DATETIME là giờ UTC: trong SQL dùng UTC_TIMESTAMP(3), không dùng NOW().
--    * Tiền là VND, số nguyên (BIGINT).
--    * Giá trị ENUM trùng hằng số trong shared/src/constants, để không phải đổi qua lại.
--    * Collation utf8mb4_bin: so sánh phân biệt hoa thường và dấu ("Rare" khác "rare").
--      Tìm kiếm bỏ dấu làm trong app (shared/src/lib/text.ts).
--
--  Ghi đơn hàng, sản phẩm và tồn kho CHỈ qua repository của server (src/repositories): mỗi thao tác là một
--  giao dịch, khóa dòng trước khi sửa, nên tồn kho, số đang giữ và lịch sử kho luôn khớp nhau.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. DANH MỤC THẺ
-- ---------------------------------------------------------------------

-- Loại game. slug = GameCode của app: pokemon, one-piece, yugioh, mtg
CREATE TABLE IF NOT EXISTS games (
    id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name  VARCHAR(100) NOT NULL UNIQUE,
    slug  VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- Bộ mở rộng. release_date sau hôm nay = hàng của set đang pre-order.
CREATE TABLE IF NOT EXISTS card_sets (
    id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    game_id       INT UNSIGNED NOT NULL,
    name          VARCHAR(150) NOT NULL,
    code          VARCHAR(20)  NOT NULL,
    release_date  DATE,
    UNIQUE KEY uq_card_sets_code (game_id, code),
    CONSTRAINT fk_card_sets_game FOREIGN KEY (game_id) REFERENCES games (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- Lá bài gốc (không có giá, không có tồn kho).
-- Cùng số thứ tự có thể có nhiều độ hiếm (Yu-Gi-Oh! Rarity Collection) nên khóa gồm cả rarity.
CREATE TABLE IF NOT EXISTS cards (
    id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    set_id       INT UNSIGNED NOT NULL,
    name         VARCHAR(150) NOT NULL,
    card_number  VARCHAR(30)  NOT NULL,      -- "199/165", "OP01-024", "LOB-005"
    rarity       VARCHAR(50)  NOT NULL,      -- Common, Special Illustration Rare...
    card_type    VARCHAR(50),                -- Pokémon / Trainer / Monster / Creature...
    image_url    TEXT,
    attributes   JSON,                       -- thông số riêng từng game: HP, hệ...
    UNIQUE KEY uq_cards_print (set_id, card_number, rarity),
    CONSTRAINT fk_cards_set FOREIGN KEY (set_id) REFERENCES card_sets (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- ---------------------------------------------------------------------
-- 2. SẢN PHẨM & KHO
-- ---------------------------------------------------------------------

-- Loại sản phẩm:
--   category single / graded : code SINGLE, GRADED
--   category sealed          : code = loại hộp (BOOSTER_BOX, ETB...), name hiện ở ô "Độ hiếm" của hàng seal
--   category accessory       : code = mã nhóm phụ kiện (SLV, TPL, BND...: quyết định hình vẽ tạm), name = tên nhóm
CREATE TABLE IF NOT EXISTS product_types (
    id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    code         VARCHAR(30)  NOT NULL UNIQUE,
    name         VARCHAR(100) NOT NULL,
    category     ENUM('single', 'sealed', 'graded', 'accessory') NOT NULL,
    can_contain  BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order   INT     NOT NULL DEFAULT 0,
    is_active    BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- Một trang sản phẩm (= Card của app). id là slug trên URL, vd. pkm-sv08-238.
CREATE TABLE IF NOT EXISTS products (
    id                   VARCHAR(120) PRIMARY KEY,
    type_id              INT UNSIGNED NOT NULL,
    set_id               INT UNSIGNED,                           -- NULL: phụ kiện dùng chung mọi game
    card_id              INT UNSIGNED,                           -- thẻ lẻ và thẻ đã chấm điểm
    contains_product_id  VARCHAR(120),                           -- box / ETB chứa pack nào
    contains_quantity    INT,                                    -- ... bao nhiêu pack
    cards_per_pack       INT,                                    -- chỉ cho pack
    name                 VARCHAR(200) NOT NULL,
    description          TEXT,
    language             ENUM('EN', 'JP', 'VN', 'CN')            NOT NULL DEFAULT 'EN',
    finish               ENUM('normal', 'holo', 'reverse-holo')  NOT NULL DEFAULT 'normal',
    first_edition        BOOLEAN NOT NULL DEFAULT FALSE,
    print_group          VARCHAR(140) NOT NULL,                  -- các bản in của cùng 1 lá dùng chung giá trị này
    price_condition      ENUM('NM', 'LP', 'MP', 'HP', 'DMG'),    -- tình trạng mà price_history theo dõi (chỉ thẻ lẻ)
    grading_company      ENUM('PSA', 'BGS', 'CGC'),              -- chỉ thẻ đã chấm điểm
    grade_score          VARCHAR(10),                            -- "10", "9.5"
    cert_number          VARCHAR(30),
    image_url            TEXT,
    art_from             CHAR(7) NOT NULL DEFAULT '#D9D9D9',     -- màu tạm khi chưa có ảnh
    art_to               CHAR(7) NOT NULL DEFAULT '#8A8A8A',
    is_active            BOOLEAN NOT NULL DEFAULT TRUE,
    created_at           DATETIME(3) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    KEY idx_products_print (print_group),
    CONSTRAINT fk_products_type     FOREIGN KEY (type_id) REFERENCES product_types (id),
    CONSTRAINT fk_products_set      FOREIGN KEY (set_id)  REFERENCES card_sets (id),
    CONSTRAINT fk_products_card     FOREIGN KEY (card_id) REFERENCES cards (id),
    CONSTRAINT fk_products_contains FOREIGN KEY (contains_product_id) REFERENCES products (id),
    CONSTRAINT ck_products_id       CHECK (id REGEXP '^[a-z0-9][a-z0-9-]*$'),
    CONSTRAINT ck_products_colors   CHECK (art_from REGEXP '^#[0-9A-Fa-f]{6}$' AND art_to REGEXP '^#[0-9A-Fa-f]{6}$'),
    CONSTRAINT ck_products_contains CHECK ((contains_product_id IS NULL) = (contains_quantity IS NULL)
                                           AND (contains_product_id IS NULL OR contains_product_id <> id)
                                           AND (contains_quantity IS NULL OR contains_quantity > 0)
                                           AND (cards_per_pack IS NULL OR cards_per_pack > 0)),
    CONSTRAINT ck_products_grade    CHECK ((grading_company IS NULL) = (grade_score IS NULL)
                                           AND (grade_score IS NULL) = (cert_number IS NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- Lựa chọn bán được của sản phẩm: thẻ lẻ mỗi tình trạng 1 dòng; seal / phụ kiện / slab 1 dòng, card_condition NULL.
-- stock = đang có trong kho; reserved = đang giữ cho đơn pending. Bán được = stock - reserved.
-- (CONDITION là từ khóa của MySQL nên cột tên là card_condition.)
CREATE TABLE IF NOT EXISTS listings (
    id              VARCHAR(140) PRIMARY KEY,                    -- vd. l-pkm-sv08-238-nm
    product_id      VARCHAR(120) NOT NULL,
    card_condition  ENUM('NM', 'LP', 'MP', 'HP', 'DMG'),
    -- UNIQUE của MySQL cho phép nhiều NULL: đổi NULL thành '' để hàng không có tình trạng cũng chỉ có 1 dòng.
    condition_key   VARCHAR(3) GENERATED ALWAYS AS (COALESCE(card_condition, '')) STORED,
    sku             VARCHAR(60) UNIQUE,
    price           BIGINT NOT NULL,
    stock           INT    NOT NULL DEFAULT 0,
    reserved        INT    NOT NULL DEFAULT 0,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE KEY uq_listings_condition (product_id, condition_key),
    CONSTRAINT fk_listings_product FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE,
    CONSTRAINT ck_listings_price   CHECK (price >= 0),
    CONSTRAINT ck_listings_stock   CHECK (reserved >= 0 AND reserved <= stock)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- Giá theo tháng (month = ngày 1 của tháng): biểu đồ lịch sử giá, "giá biến động".
-- Thẻ lẻ theo dõi MỘT tình trạng cố định (products.price_condition, tốt nhất lúc thêm sản phẩm). Không cố định thì ẩn NM
-- hay thêm NM sau LP sẽ làm biểu đồ nhảy giá dù không có giá nào đổi.
CREATE TABLE IF NOT EXISTS price_history (
    product_id  VARCHAR(120) NOT NULL,
    month       DATE   NOT NULL,
    price       BIGINT NOT NULL,
    PRIMARY KEY (product_id, month),
    CONSTRAINT fk_price_history_product FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE,
    CONSTRAINT ck_price_history CHECK (price >= 0 AND DAYOFMONTH(month) = 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- ---------------------------------------------------------------------
-- 3. NGƯỜI DÙNG & ĐĂNG NHẬP
-- ---------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS users (
    id                 CHAR(36) PRIMARY KEY,                     -- UUID do server tạo
    email              VARCHAR(255) UNIQUE,                      -- viết thường; NULL: tài khoản Facebook không có email
    email_verified_at  DATETIME(3),                              -- NULL: chưa xác minh, chưa đăng nhập bằng mật khẩu được
    password_hash      VARCHAR(100),                             -- bcrypt; NULL: chỉ đăng nhập bằng Google / Facebook
    full_name          VARCHAR(150),
    phone              VARCHAR(20),                              -- số liên hệ giao hàng, dạng 0901234567
    address            TEXT,                                     -- địa chỉ giao hàng mặc định
    role               ENUM('customer', 'staff', 'admin') NOT NULL DEFAULT 'customer',
    sign_up_method     ENUM('email', 'phone', 'google', 'facebook') NOT NULL DEFAULT 'email',
    marketing_opt_in   BOOLEAN NOT NULL DEFAULT FALSE,           -- nhận email khi mở bán set mới
    note               TEXT,                                     -- ghi chú nội bộ của shop, KHÔNG gửi cho khách
    locked_at          DATETIME(3),                              -- khác NULL: tài khoản đang bị khóa
    last_sign_in_at    DATETIME(3),
    created_at         DATETIME(3) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    KEY idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- Tài khoản Google / Facebook đã nối với người dùng.
CREATE TABLE IF NOT EXISTS oauth_accounts (
    provider          ENUM('google', 'facebook') NOT NULL,
    provider_user_id  VARCHAR(255) NOT NULL,
    user_id           CHAR(36)     NOT NULL,
    created_at        DATETIME(3)  NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    PRIMARY KEY (provider, provider_user_id),
    CONSTRAINT fk_oauth_accounts_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- Phiên đăng nhập. Cookie giữ mã ngẫu nhiên, database chỉ giữ mã băm SHA-256: lộ database cũng không dùng được phiên.
CREATE TABLE IF NOT EXISTS sessions (
    token_hash  CHAR(64) PRIMARY KEY,
    user_id     CHAR(36)    NOT NULL,
    created_at  DATETIME(3) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    expires_at  DATETIME(3) NOT NULL,
    KEY idx_sessions_expires (expires_at),
    CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- Mã trong link gửi qua email (xác minh email, đặt lại mật khẩu). Cũng chỉ lưu mã băm.
CREATE TABLE IF NOT EXISTS auth_tokens (
    token_hash  CHAR(64) PRIMARY KEY,
    user_id     CHAR(36) NOT NULL,
    purpose     ENUM('verify_email', 'reset_password') NOT NULL,
    created_at  DATETIME(3) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    expires_at  DATETIME(3) NOT NULL,
    KEY idx_auth_tokens_expires (expires_at),
    CONSTRAINT fk_auth_tokens_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- ---------------------------------------------------------------------
-- 4. BÁN HÀNG
-- ---------------------------------------------------------------------

-- Giỏ hàng của người đã đăng nhập (chưa dùng: app đang giữ giỏ trong localStorage).
CREATE TABLE IF NOT EXISTS cart_items (
    user_id     CHAR(36)     NOT NULL,
    listing_id  VARCHAR(140) NOT NULL,
    quantity    INT          NOT NULL,
    added_at    DATETIME(3)  NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    PRIMARY KEY (user_id, listing_id),
    CONSTRAINT fk_cart_items_user    FOREIGN KEY (user_id)    REFERENCES users (id)    ON DELETE CASCADE,
    CONSTRAINT fk_cart_items_listing FOREIGN KEY (listing_id) REFERENCES listings (id) ON DELETE CASCADE,
    CONSTRAINT ck_cart_items_quantity CHECK (quantity > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- Đơn hàng. Mã đơn CV + ngày đặt (yymmdd, giờ VN) + số thứ tự trong ngày: CV261209-042.
CREATE TABLE IF NOT EXISTS orders (
    id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_code       VARCHAR(20) NOT NULL UNIQUE,
    user_id          CHAR(36),                                   -- NULL = khách vãng lai / tài khoản đã xóa
    status           ENUM('pending', 'packing', 'shipping', 'delivered', 'cancelled', 'returned') NOT NULL DEFAULT 'pending',
    ship_name        VARCHAR(150) NOT NULL,
    ship_phone       VARCHAR(20)  NOT NULL,
    ship_email       VARCHAR(255),
    ship_province    VARCHAR(100) NOT NULL,
    ship_address     TEXT         NOT NULL,                      -- số nhà, đường, phường / xã
    customer_note    TEXT,
    shipping_method  ENUM('ghn', 'ghtk', 'viettel-post') NOT NULL,
    tracking_number  VARCHAR(50),
    subtotal         BIGINT NOT NULL,
    shipping_fee     BIGINT NOT NULL DEFAULT 0,
    insurance_fee    BIGINT NOT NULL DEFAULT 0,
    total            BIGINT NOT NULL,
    payment_method   ENUM('cod', 'vietqr', 'vnpay', 'momo', 'zalopay') NOT NULL DEFAULT 'cod',
    payment_status   ENUM('unpaid', 'paid', 'refunded') NOT NULL DEFAULT 'unpaid',
    paid_at          DATETIME(3),
    created_at       DATETIME(3) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    KEY idx_orders_user   (user_id, created_at),
    KEY idx_orders_status (status, created_at),
    KEY idx_orders_phone  (ship_phone, status),
    CONSTRAINT fk_orders_user     FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL,
    CONSTRAINT ck_orders_code     CHECK (order_code REGEXP '^CV[0-9]{6}-[0-9]{3}$'),
    CONSTRAINT ck_orders_shipping CHECK (TRIM(ship_name) <> '' AND TRIM(ship_phone) <> ''
                                         AND TRIM(ship_province) <> '' AND TRIM(ship_address) <> ''),
    CONSTRAINT ck_orders_total    CHECK (subtotal >= 0 AND shipping_fee >= 0 AND insurance_fee >= 0
                                         AND total = subtotal + shipping_fee + insurance_fee)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- Dòng hàng: chụp lại tên, thông số, giá lúc mua để đơn cũ không đổi khi sửa sản phẩm.
CREATE TABLE IF NOT EXISTS order_items (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id        BIGINT UNSIGNED NOT NULL,
    listing_id      VARCHAR(140) NOT NULL,
    product_id      VARCHAR(120) NOT NULL,
    product_name    VARCHAR(200) NOT NULL,
    spec            VARCHAR(200) NOT NULL,                       -- "SV08 · 238/191 · EN"
    card_condition  ENUM('NM', 'LP', 'MP', 'HP', 'DMG'),
    grade_label     VARCHAR(30),                                 -- "PSA 10"
    unit_price      BIGINT NOT NULL,
    quantity        INT    NOT NULL,
    CONSTRAINT fk_order_items_order   FOREIGN KEY (order_id)   REFERENCES orders (id) ON DELETE CASCADE,
    CONSTRAINT fk_order_items_listing FOREIGN KEY (listing_id) REFERENCES listings (id),
    CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products (id),
    CONSTRAINT ck_order_items CHECK (unit_price >= 0 AND quantity > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- Lịch sử đơn: mỗi lần đổi trạng thái 1 dòng (mốc đầu là lúc đặt), kèm ghi chú (lý do hủy, mã vận đơn...).
CREATE TABLE IF NOT EXISTS order_events (
    id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id    BIGINT UNSIGNED NOT NULL,
    status      ENUM('pending', 'packing', 'shipping', 'delivered', 'cancelled', 'returned') NOT NULL,
    note        TEXT,
    created_at  DATETIME(3) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    KEY idx_order_events_order (order_id, created_at),
    CONSTRAINT fk_order_events_order FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- Bộ đếm số đơn theo ngày (giờ VN) để tạo mã đơn.
CREATE TABLE IF NOT EXISTS order_code_counters (
    day          DATE PRIMARY KEY,
    last_number  INT NOT NULL,
    CONSTRAINT ck_order_code_counters CHECK (last_number BETWEEN 0 AND 999)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- Lịch sử thay đổi kho: nhập, bán, trả, kiểm kho, tách box.
CREATE TABLE IF NOT EXISTS inventory_transactions (
    id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    listing_id  VARCHAR(140) NOT NULL,
    type        ENUM('purchase', 'sale', 'return', 'adjustment', 'break_out', 'break_in') NOT NULL,
    quantity    INT NOT NULL,                                    -- dương = nhập, âm = xuất
    unit_cost   BIGINT,                                          -- giá vốn (để tính lãi)
    order_id    BIGINT UNSIGNED,                                 -- đơn gây ra thay đổi (sale / return)
    note        TEXT,
    created_at  DATETIME(3) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    KEY idx_inventory_listing (listing_id, created_at),
    CONSTRAINT fk_inventory_listing FOREIGN KEY (listing_id) REFERENCES listings (id),
    CONSTRAINT fk_inventory_order   FOREIGN KEY (order_id)   REFERENCES orders (id),
    CONSTRAINT ck_inventory_quantity CHECK (quantity <> 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- Đếm số lần đặt đơn / tra cứu / đăng nhập để chống phá (src/repositories/rate-limit.repository.ts).
-- Mỗi dòng: một việc của một người dùng mạng (vd. "order:<mã băm của IP>:600") trong một khoảng thời gian.
CREATE TABLE IF NOT EXISTS rate_limits (
    bucket        VARCHAR(191) NOT NULL,
    window_start  DATETIME     NOT NULL,
    hits          INT          NOT NULL,
    PRIMARY KEY (bucket, window_start),
    KEY idx_rate_limits_window (window_start)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- ---------------------------------------------------------------------
-- 5. VIEW CHO TRANG QUẢN TRỊ /admin/users
-- ---------------------------------------------------------------------
-- Gộp users + thống kê đơn, khớp model User của app (shared/src/models/user.model.ts).
CREATE OR REPLACE VIEW user_overview AS
SELECT
    u.id, u.full_name, u.email, u.phone, u.role,
    CASE
        WHEN u.locked_at IS NOT NULL    THEN 'locked'
        WHEN u.email_verified_at IS NULL AND u.sign_up_method = 'email' THEN 'unverified'
        ELSE 'active'
    END                             AS status,         -- UserStatus
    u.sign_up_method, u.marketing_opt_in, u.note,
    COALESCE(s.order_count, 0)      AS order_count,    -- mọi đơn
    COALESCE(s.total_spent, 0)      AS total_spent,    -- chỉ đơn đã giao
    u.created_at, u.last_sign_in_at
FROM users u
LEFT JOIN (
    SELECT user_id,
           COUNT(*)                                      AS order_count,
           SUM(IF(status = 'delivered', total, 0))       AS total_spent
    FROM orders
    WHERE user_id IS NOT NULL
    GROUP BY user_id
) s ON s.user_id = u.id;
