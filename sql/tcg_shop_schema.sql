-- =====================================================================
--  CSDL WEB BÁN & QUẢN LÝ THẺ BÀI – BẢN TINH GỌN (10 bảng)
--  PostgreSQL
--  Hỗ trợ: nhiều game, thẻ lẻ, pack, box (tách box ra pack lẻ)
-- =====================================================================

CREATE TYPE card_condition AS ENUM ('NM', 'LP', 'MP', 'HP', 'DMG');
CREATE TYPE inv_txn_type   AS ENUM ('PURCHASE', 'SALE', 'RETURN', 'ADJUSTMENT', 'BREAK_OUT', 'BREAK_IN');
CREATE TYPE user_role      AS ENUM ('CUSTOMER', 'STAFF', 'ADMIN');
CREATE TYPE order_status   AS ENUM ('PENDING', 'PAID', 'SHIPPING', 'COMPLETED', 'CANCELLED', 'REFUNDED');

-- ---------------------------------------------------------------------
-- 1. DANH MỤC THẺ
-- ---------------------------------------------------------------------

-- Loại game: Pokémon, Yu-Gi-Oh!, Magic, One Piece...
CREATE TABLE games (
    id     SERIAL PRIMARY KEY,
    name   VARCHAR(100) NOT NULL UNIQUE,
    slug   VARCHAR(100) NOT NULL UNIQUE
);

-- Bộ mở rộng: 151, Paldea Evolved...
-- Mẹo: hàng không thuộc set nào thì tạo set "Khác / Promo" cho game đó
CREATE TABLE card_sets (
    id            SERIAL PRIMARY KEY,
    game_id       INT NOT NULL REFERENCES games(id),
    name          VARCHAR(150) NOT NULL,
    code          VARCHAR(20),
    release_date  DATE,
    UNIQUE (game_id, code)
);

-- Lá bài gốc (không có giá, không có tồn kho)
CREATE TABLE cards (
    id           SERIAL PRIMARY KEY,
    set_id       INT NOT NULL REFERENCES card_sets(id),
    name         VARCHAR(150) NOT NULL,
    card_number  VARCHAR(20) NOT NULL,      -- "199/165"
    rarity       VARCHAR(50),               -- Common, Rare, SIR...
    card_type    VARCHAR(50),               -- Pokémon / Trainer / Energy...
    image_url    TEXT,
    attributes   JSONB,                     -- thông số riêng từng game: HP, hệ...
    UNIQUE (set_id, card_number)
);

-- ---------------------------------------------------------------------
-- 2. SẢN PHẨM & KHO
-- ---------------------------------------------------------------------

-- Loại sản phẩm: Thẻ lẻ, Booster Pack, Booster Box, ETB... (admin tự thêm)
CREATE TABLE product_types (
    id             SERIAL PRIMARY KEY,
    code           VARCHAR(30)  NOT NULL UNIQUE,   -- SINGLE, PACK, BOX...
    name           VARCHAR(100) NOT NULL,          -- tên hiển thị
    requires_card  BOOLEAN NOT NULL DEFAULT FALSE, -- TRUE: form hiện ô chọn lá bài + tình trạng
    can_contain    BOOLEAN NOT NULL DEFAULT FALSE, -- TRUE: form hiện ô "chứa sản phẩm nào, bao nhiêu"
    sort_order     INT     NOT NULL DEFAULT 0,
    is_active      BOOLEAN NOT NULL DEFAULT TRUE
);

-- Sản phẩm bán: mọi loại chung 1 bảng, tồn kho nằm luôn ở đây
CREATE TABLE products (
    id                   SERIAL PRIMARY KEY,
    set_id               INT NOT NULL REFERENCES card_sets(id),   -- lọc theo set / game
    card_id              INT REFERENCES cards(id),                -- chỉ dùng cho thẻ lẻ
    type_id              INT NOT NULL REFERENCES product_types(id),
    contains_product_id  INT REFERENCES products(id),             -- box này chứa pack nào
    contains_quantity    INT CHECK (contains_quantity > 0),       -- ... bao nhiêu pack
    cards_per_pack       INT CHECK (cards_per_pack > 0),          -- chỉ cho pack: 7 (JP), 10 (EN)...
    sku                  VARCHAR(50) NOT NULL UNIQUE,
    name                 VARCHAR(200) NOT NULL,
    description          TEXT,
    language             VARCHAR(10) DEFAULT 'EN',
    condition            card_condition,                          -- thẻ lẻ: NM, LP...
    is_foil              BOOLEAN NOT NULL DEFAULT FALSE,
    grade                VARCHAR(20),                             -- 'PSA 10', NULL nếu chưa grade
    price                NUMERIC(12,2) NOT NULL CHECK (price >= 0),
    stock                INT NOT NULL DEFAULT 0 CHECK (stock >= 0),     -- số lượng đang có
    reserved             INT NOT NULL DEFAULT 0 CHECK (reserved >= 0),  -- đang giữ cho đơn chưa thanh toán
    image_url            TEXT,
    is_active            BOOLEAN NOT NULL DEFAULT TRUE,
    created_at           TIMESTAMPTZ DEFAULT now(),
    CHECK ((contains_product_id IS NULL) = (contains_quantity IS NULL)),
    CHECK (contains_product_id <> id)
);

-- Lịch sử thay đổi kho: nhập, bán, trả, kiểm kho, tách box
CREATE TABLE inventory_transactions (
    id          BIGSERIAL PRIMARY KEY,
    product_id  INT NOT NULL REFERENCES products(id),
    type        inv_txn_type NOT NULL,
    quantity    INT NOT NULL,                -- dương = nhập, âm = xuất
    unit_cost   NUMERIC(12,2),               -- giá vốn (để tính lãi)
    note        TEXT,                        -- vd: 'Đơn DH0001', 'Tách 1 box'
    created_at  TIMESTAMPTZ DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 3. NGƯỜI DÙNG & BÁN HÀNG
-- ---------------------------------------------------------------------

CREATE TABLE users (
    id             SERIAL PRIMARY KEY,
    email          VARCHAR(255) NOT NULL UNIQUE,
    password_hash  TEXT NOT NULL,
    full_name      VARCHAR(150),
    phone          VARCHAR(20),
    address        TEXT,                     -- địa chỉ giao hàng mặc định
    role           user_role NOT NULL DEFAULT 'CUSTOMER',
    created_at     TIMESTAMPTZ DEFAULT now()
);

-- Giỏ hàng (khách chưa đăng nhập thì giữ giỏ ở trình duyệt)
CREATE TABLE cart_items (
    user_id     INT REFERENCES users(id) ON DELETE CASCADE,
    product_id  INT REFERENCES products(id) ON DELETE CASCADE,
    quantity    INT NOT NULL CHECK (quantity > 0),
    added_at    TIMESTAMPTZ DEFAULT now(),
    PRIMARY KEY (user_id, product_id)
);

-- Đơn hàng (gồm luôn thông tin giao hàng và thanh toán)
CREATE TABLE orders (
    id              BIGSERIAL PRIMARY KEY,
    order_code      VARCHAR(30) NOT NULL UNIQUE,
    user_id         INT REFERENCES users(id),          -- NULL = khách vãng lai
    status          order_status NOT NULL DEFAULT 'PENDING',
    ship_name       VARCHAR(150) NOT NULL,
    ship_phone      VARCHAR(20)  NOT NULL,
    ship_address    TEXT         NOT NULL,
    subtotal        NUMERIC(12,2) NOT NULL,
    shipping_fee    NUMERIC(12,2) NOT NULL DEFAULT 0,
    total           NUMERIC(12,2) NOT NULL,
    payment_method  VARCHAR(30) NOT NULL DEFAULT 'COD', -- COD, BANK, MOMO, VNPAY...
    payment_status  VARCHAR(20) NOT NULL DEFAULT 'UNPAID', -- UNPAID, PAID, REFUNDED
    paid_at         TIMESTAMPTZ,
    note            TEXT,
    created_at      TIMESTAMPTZ DEFAULT now()
);

-- Chi tiết đơn: lưu tên + giá lúc mua để đơn cũ không đổi khi sửa sản phẩm
CREATE TABLE order_items (
    id            BIGSERIAL PRIMARY KEY,
    order_id      BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id    INT NOT NULL REFERENCES products(id),
    product_name  VARCHAR(200) NOT NULL,
    unit_price    NUMERIC(12,2) NOT NULL,
    quantity      INT NOT NULL CHECK (quantity > 0)
);

-- ---------------------------------------------------------------------
-- INDEX
-- ---------------------------------------------------------------------
CREATE INDEX idx_cards_name        ON cards (name);
CREATE INDEX idx_products_set      ON products (set_id);
CREATE INDEX idx_products_card     ON products (card_id);
CREATE INDEX idx_products_type     ON products (type_id);
CREATE INDEX idx_inv_txn_product   ON inventory_transactions (product_id, created_at);
CREATE INDEX idx_orders_user       ON orders (user_id, created_at DESC);
