-- =====================================================================
--  CSDL WEB BÁN & QUẢN LÝ THẺ BÀI – SCHEMA v2
--  PostgreSQL 15+ trên Supabase (dùng schema `auth` và hàm auth.uid() của Supabase)
--
--  Thứ tự chạy trong Supabase Dashboard > SQL Editor:
--    1. sql/reset.sql            (chỉ khi project đã chạy bản schema cũ)
--    2. sql/tcg_shop_schema.sql  (file này)
--    3. sql/product_admin.sql    (hàm quản lý sản phẩm, bucket ảnh)
--    4. sql/security.sql         (chống đặt đơn ảo, khóa tài khoản có hiệu lực ngay)
--    5. sql/seed.sql             (dữ liệu mẫu)
--
--  Mô hình khớp app (sell_card_web/src/models):
--    games -> card_sets -> cards        : thông tin chung của lá bài
--    products                           : 1 trang sản phẩm (= Card của app): thẻ lẻ theo ngôn ngữ / finish,
--                                         slab đã chấm điểm, hàng seal, phụ kiện
--    listings                           : từng lựa chọn bán được của sản phẩm (tình trạng, giá, tồn kho)
--    orders -> order_items, order_events: đơn hàng, dòng hàng (chụp lại giá lúc mua), lịch sử đơn
--
--  Giá trị enum trùng hằng số trong sell_card_web/src/constants (viết thường) để không phải đổi qua lại.
--  Tiền là VND, số nguyên (BIGINT).
--
--  Tài khoản: Supabase Auth giữ email, mật khẩu, số điện thoại OTP, xác minh, đăng nhập Google/Facebook,
--  lần đăng nhập cuối, khóa (ban) trong auth.users. Bảng `profiles` chỉ giữ phần của shop.
--
--  Ghi đơn hàng và tồn kho CHỈ qua các hàm place_order / change_order_status / set_payment_status
--  (gọi từ server bằng khóa secret), để mọi thay đổi kho nằm trong 1 giao dịch.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. ENUM
-- ---------------------------------------------------------------------
CREATE TYPE card_condition   AS ENUM ('NM', 'LP', 'MP', 'HP', 'DMG');                    -- constants/card-conditions.ts
CREATE TYPE card_language    AS ENUM ('EN', 'JP', 'VN', 'CN');                           -- CARD_LANGUAGES
CREATE TYPE card_finish      AS ENUM ('normal', 'holo', 'reverse-holo');                 -- CARD_FINISHES
CREATE TYPE product_category AS ENUM ('single', 'sealed', 'graded', 'accessory');        -- PRODUCT_TYPES
CREATE TYPE grading_company  AS ENUM ('PSA', 'BGS', 'CGC');                              -- GRADING_COMPANIES
CREATE TYPE inv_txn_type     AS ENUM ('purchase', 'sale', 'return', 'adjustment', 'break_out', 'break_in');
CREATE TYPE user_role        AS ENUM ('customer', 'staff', 'admin');                     -- constants/users.ts
CREATE TYPE order_status     AS ENUM ('pending', 'packing', 'shipping', 'delivered', 'cancelled', 'returned'); -- constants/orders.ts
CREATE TYPE payment_status   AS ENUM ('unpaid', 'paid', 'refunded');                     -- PAYMENT_STATUSES
CREATE TYPE payment_method   AS ENUM ('cod', 'vietqr', 'vnpay', 'momo', 'zalopay');      -- constants/checkout.ts
CREATE TYPE shipping_method  AS ENUM ('ghn', 'ghtk', 'viettel-post');                    -- SHIPPING_METHODS

-- ---------------------------------------------------------------------
-- 1. DANH MỤC THẺ
-- ---------------------------------------------------------------------

-- Loại game. slug = GameCode của app: pokemon, one-piece, yugioh, mtg
CREATE TABLE games (
    id    SERIAL PRIMARY KEY,
    name  VARCHAR(100) NOT NULL UNIQUE,
    slug  VARCHAR(100) NOT NULL UNIQUE
);

-- Bộ mở rộng. release_date sau hôm nay = hàng của set đang pre-order.
CREATE TABLE card_sets (
    id            SERIAL PRIMARY KEY,
    game_id       INT NOT NULL REFERENCES games(id),
    name          VARCHAR(150) NOT NULL,
    code          VARCHAR(20)  NOT NULL,
    release_date  DATE,
    UNIQUE (game_id, code)
);

-- Lá bài gốc (không có giá, không có tồn kho).
-- Cùng số thứ tự có thể có nhiều độ hiếm (Yu-Gi-Oh! Rarity Collection) nên khóa gồm cả rarity.
CREATE TABLE cards (
    id           SERIAL PRIMARY KEY,
    set_id       INT NOT NULL REFERENCES card_sets(id),
    name         VARCHAR(150) NOT NULL,
    card_number  VARCHAR(30)  NOT NULL,      -- "199/165", "OP01-024", "LOB-005"
    rarity       VARCHAR(50)  NOT NULL,      -- Common, Special Illustration Rare...
    card_type    VARCHAR(50),                -- Pokémon / Trainer / Monster / Creature...
    image_url    TEXT,
    attributes   JSONB,                      -- thông số riêng từng game: HP, hệ...
    UNIQUE (set_id, card_number, rarity)
);

-- ---------------------------------------------------------------------
-- 2. SẢN PHẨM & KHO
-- ---------------------------------------------------------------------

-- Loại sản phẩm (admin tự thêm):
--   category single / graded : code SINGLE, GRADED
--   category sealed          : code = loại hộp (BOOSTER_BOX, ETB...), name hiện ở ô "Độ hiếm" của hàng seal
--   category accessory       : code = mã nhóm phụ kiện (SLV, TPL, BND...: quyết định hình vẽ tạm), name = tên nhóm
CREATE TABLE product_types (
    id           SERIAL PRIMARY KEY,
    code         VARCHAR(30)  NOT NULL UNIQUE,
    name         VARCHAR(100) NOT NULL,
    category     product_category NOT NULL,
    can_contain  BOOLEAN NOT NULL DEFAULT FALSE,  -- TRUE: form hiện ô "chứa sản phẩm nào, bao nhiêu"
    sort_order   INT     NOT NULL DEFAULT 0,
    is_active    BOOLEAN NOT NULL DEFAULT TRUE
);

-- Một trang sản phẩm (= Card của app). id là slug trên URL, vd. pkm-sv08-238.
CREATE TABLE products (
    id                   TEXT PRIMARY KEY CHECK (id ~ '^[a-z0-9][a-z0-9-]*$'),
    type_id              INT  NOT NULL REFERENCES product_types(id),
    set_id               INT  REFERENCES card_sets(id),          -- NULL: phụ kiện dùng chung mọi game
    card_id              INT  REFERENCES cards(id),              -- thẻ lẻ và thẻ đã chấm điểm
    contains_product_id  TEXT REFERENCES products(id),           -- box / ETB chứa pack nào
    contains_quantity    INT  CHECK (contains_quantity > 0),     -- ... bao nhiêu pack
    cards_per_pack       INT  CHECK (cards_per_pack > 0),        -- chỉ cho pack
    name                 VARCHAR(200) NOT NULL,
    description          TEXT,
    language             card_language NOT NULL DEFAULT 'EN',
    finish               card_finish   NOT NULL DEFAULT 'normal',
    first_edition        BOOLEAN NOT NULL DEFAULT FALSE,
    print_group          TEXT NOT NULL,                          -- các bản in của cùng 1 lá dùng chung giá trị này
    grading_company      grading_company,                        -- chỉ thẻ đã chấm điểm
    grade_score          VARCHAR(10),                            -- "10", "9.5"
    cert_number          VARCHAR(30),
    image_url            TEXT,
    art_from             TEXT NOT NULL DEFAULT '#D9D9D9' CHECK (art_from ~ '^#[0-9A-Fa-f]{6}$'), -- màu tạm khi chưa có ảnh
    art_to               TEXT NOT NULL DEFAULT '#8A8A8A' CHECK (art_to   ~ '^#[0-9A-Fa-f]{6}$'),
    is_active            BOOLEAN NOT NULL DEFAULT TRUE,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK ((contains_product_id IS NULL) = (contains_quantity IS NULL)),
    CHECK (contains_product_id <> id),
    CHECK ((grading_company IS NULL) = (grade_score IS NULL) AND (grade_score IS NULL) = (cert_number IS NULL))
);

-- Lựa chọn bán được của sản phẩm: thẻ lẻ mỗi tình trạng 1 dòng; seal / phụ kiện / slab 1 dòng, condition NULL.
-- stock = đang có trong kho; reserved = đang giữ cho đơn pending. Bán được = stock - reserved.
CREATE TABLE listings (
    id          TEXT PRIMARY KEY,                                -- vd. l-pkm-sv08-238-nm
    product_id  TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    condition   card_condition,
    sku         VARCHAR(60) UNIQUE,
    price       BIGINT NOT NULL CHECK (price >= 0),
    stock       INT    NOT NULL DEFAULT 0 CHECK (stock >= 0),
    reserved    INT    NOT NULL DEFAULT 0 CHECK (reserved >= 0),
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    CHECK (reserved <= stock),
    UNIQUE NULLS NOT DISTINCT (product_id, condition)
);

-- Giá theo tháng (month = ngày 1 của tháng): biểu đồ lịch sử giá, "giá biến động".
CREATE TABLE price_history (
    product_id  TEXT   NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    month       DATE   NOT NULL CHECK (EXTRACT(DAY FROM month) = 1),
    price       BIGINT NOT NULL CHECK (price >= 0),
    PRIMARY KEY (product_id, month)
);

-- ---------------------------------------------------------------------
-- 3. NGƯỜI DÙNG & BÁN HÀNG
-- ---------------------------------------------------------------------

-- Hồ sơ người dùng: 1–1 với auth.users, tự tạo bằng trigger khi đăng ký (phần 5).
-- Email, ngày đăng ký, lần đăng nhập cuối, cách đăng ký, xác minh, khóa: đọc từ auth.users (view user_overview).
CREATE TABLE profiles (
    id                UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name         VARCHAR(150),
    phone             VARCHAR(20),                       -- số liên hệ giao hàng, dạng 0901234567
    address           TEXT,                              -- địa chỉ giao hàng mặc định
    role              user_role NOT NULL DEFAULT 'customer',
    marketing_opt_in  BOOLEAN   NOT NULL DEFAULT FALSE,  -- nhận email khi mở bán set mới
    note              TEXT                               -- ghi chú nội bộ của shop, khách KHÔNG đọc được
);

-- Giỏ hàng của người đã đăng nhập (chưa dùng: app đang giữ giỏ trong localStorage).
CREATE TABLE cart_items (
    user_id     UUID NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
    listing_id  TEXT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    quantity    INT  NOT NULL CHECK (quantity > 0),
    added_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, listing_id)
);

-- Đơn hàng. Mã đơn CV + ngày đặt (yymmdd, giờ VN) + số thứ tự trong ngày: CV261209-042.
CREATE TABLE orders (
    id               BIGSERIAL PRIMARY KEY,
    order_code       VARCHAR(20) NOT NULL UNIQUE CHECK (order_code ~ '^CV[0-9]{6}-[0-9]{3}$'),
    user_id          UUID REFERENCES profiles(id) ON DELETE SET NULL,  -- NULL = khách vãng lai / tài khoản đã xóa
    status           order_status NOT NULL DEFAULT 'pending',
    ship_name        VARCHAR(150) NOT NULL CHECK (btrim(ship_name) <> ''),
    ship_phone       VARCHAR(20)  NOT NULL CHECK (btrim(ship_phone) <> ''),
    ship_email       VARCHAR(255),
    ship_province    VARCHAR(100) NOT NULL CHECK (btrim(ship_province) <> ''),
    ship_address     TEXT         NOT NULL CHECK (btrim(ship_address) <> ''),  -- số nhà, đường, phường / xã
    customer_note    TEXT,
    shipping_method  shipping_method NOT NULL,
    tracking_number  VARCHAR(50),
    subtotal         BIGINT NOT NULL CHECK (subtotal >= 0),
    shipping_fee     BIGINT NOT NULL DEFAULT 0 CHECK (shipping_fee >= 0),
    insurance_fee    BIGINT NOT NULL DEFAULT 0 CHECK (insurance_fee >= 0),
    total            BIGINT NOT NULL,
    payment_method   payment_method NOT NULL DEFAULT 'cod',
    payment_status   payment_status NOT NULL DEFAULT 'unpaid',
    paid_at          TIMESTAMPTZ,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (total = subtotal + shipping_fee + insurance_fee)
);

-- Dòng hàng: chụp lại tên, thông số, giá lúc mua để đơn cũ không đổi khi sửa sản phẩm.
CREATE TABLE order_items (
    id            BIGSERIAL PRIMARY KEY,
    order_id      BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    listing_id    TEXT   NOT NULL REFERENCES listings(id),
    product_id    TEXT   NOT NULL REFERENCES products(id),
    product_name  VARCHAR(200) NOT NULL,
    spec          VARCHAR(200) NOT NULL,     -- "SV08 · 238/191 · EN" (lib/card.ts cardSpecLine)
    condition     card_condition,
    grade_label   VARCHAR(30),               -- "PSA 10"
    unit_price    BIGINT NOT NULL CHECK (unit_price >= 0),
    quantity      INT    NOT NULL CHECK (quantity > 0)
);

-- Lịch sử đơn: mỗi lần đổi trạng thái 1 dòng (mốc đầu là lúc đặt), kèm ghi chú (lý do hủy, mã vận đơn...).
CREATE TABLE order_events (
    id          BIGSERIAL PRIMARY KEY,
    order_id    BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    status      order_status NOT NULL,
    note        TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Bộ đếm số đơn theo ngày (giờ VN) để tạo mã đơn.
CREATE TABLE order_code_counters (
    day          DATE PRIMARY KEY,
    last_number  INT NOT NULL CHECK (last_number BETWEEN 0 AND 999)
);

-- Lịch sử thay đổi kho: nhập, bán, trả, kiểm kho, tách box.
CREATE TABLE inventory_transactions (
    id          BIGSERIAL PRIMARY KEY,
    listing_id  TEXT NOT NULL REFERENCES listings(id),
    type        inv_txn_type NOT NULL,
    quantity    INT  NOT NULL CHECK (quantity <> 0),   -- dương = nhập, âm = xuất
    unit_cost   BIGINT,                                -- giá vốn (để tính lãi)
    order_id    BIGINT REFERENCES orders(id),          -- đơn gây ra thay đổi (sale / return)
    note        TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 4. INDEX
-- ---------------------------------------------------------------------
CREATE INDEX idx_cards_name          ON cards (name);
CREATE INDEX idx_products_set        ON products (set_id);
CREATE INDEX idx_products_card       ON products (card_id);
CREATE INDEX idx_products_type       ON products (type_id);
CREATE INDEX idx_products_print      ON products (print_group);
CREATE INDEX idx_listings_product    ON listings (product_id);
CREATE INDEX idx_orders_user         ON orders (user_id, created_at DESC);
CREATE INDEX idx_orders_status       ON orders (status, created_at DESC);
CREATE INDEX idx_order_items_order   ON order_items (order_id);
CREATE INDEX idx_order_events_order  ON order_events (order_id, created_at);
CREATE INDEX idx_inv_txn_listing     ON inventory_transactions (listing_id, created_at);

-- ---------------------------------------------------------------------
-- 5. TRIGGER TẠO PROFILE & HÀM KIỂM TRA QUYỀN
-- ---------------------------------------------------------------------
-- Chạy cho mọi cách đăng ký: email, OTP số điện thoại, Google, Facebook.
-- App gửi kèm khi đăng ký email:
--   supabase.auth.signUp({ email, password,
--     options: { data: { full_name, phone, marketing_opt_in } } })
-- raw_user_meta_data do NGƯỜI DÙNG tự gửi: chỉ lấy tên, số điện thoại, tùy chọn email,
-- tuyệt đối không lấy role từ đây (role luôn là mặc định customer).
CREATE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_meta   jsonb := COALESCE(NEW.raw_user_meta_data, '{}'::jsonb);
    v_phone  text  := COALESCE(NULLIF(v_meta->>'phone', ''), NULLIF(NEW.phone, ''));
BEGIN
    -- auth.users.phone lưu dạng 84901234567: đổi về 0901234567 như app
    IF v_phone LIKE '84%' THEN
        v_phone := '0' || substr(v_phone, 3);
    END IF;

    -- left(): dữ liệu lạ cũng không được làm hỏng việc tạo tài khoản
    INSERT INTO public.profiles (id, full_name, phone, marketing_opt_in)
    VALUES (
        NEW.id,
        left(COALESCE(NULLIF(v_meta->>'full_name', ''), NULLIF(v_meta->>'name', '')), 150), -- Google/Facebook gửi full_name / name
        left(v_phone, 20),
        COALESCE(v_meta->>'marketing_opt_in' = 'true', FALSE)
    );
    RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Người đang đăng nhập có phải nhân viên / quản trị không (dùng trong RLS).
-- SECURITY DEFINER để đọc profiles mà không bị chính RLS của profiles chặn (tránh đệ quy).
-- sql/security.sql thay bằng bản có kiểm tra tài khoản bị khóa.
CREATE FUNCTION public.is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = (SELECT auth.uid()) AND role IN ('staff', 'admin')
    );
$$;

-- ---------------------------------------------------------------------
-- 6. HÀM GHI ĐƠN HÀNG & TỒN KHO
-- ---------------------------------------------------------------------
-- Chỉ server gọi (khóa secret / service_role), qua supabase.rpc(...). Server phải kiểm tra
-- quyền người gọi trước (khách đặt đơn: không cần đăng nhập; đổi trạng thái: nhân viên).
-- Lỗi nghiệp vụ trả về bằng RAISE EXCEPTION với message là mã lỗi để app dịch sang tiếng Việt:
--   EMPTY_CART, INVALID_QUANTITY:<listing_id>, LISTING_UNAVAILABLE:<listing_id>, OUT_OF_STOCK:<listing_id>,
--   PRICE_CHANGED, TOO_MANY_ORDERS_TODAY, ORDER_NOT_FOUND, INVALID_TRANSITION, TRACKING_REQUIRED,
--   INVALID_PAYMENT_CHANGE

-- Đặt đơn. p_order:
-- {
--   "user_id": "<uuid>" | null,
--   "recipient": { "full_name", "phone", "email" | null, "province", "address" },
--   "customer_note": "..." | null,
--   "shipping_method": "ghn" | "ghtk" | "viettel-post",
--   "payment_method": "cod" | "vietqr" | "vnpay" | "momo" | "zalopay",
--   "shipping_fee": 35000,           -- server tính theo constants/checkout.ts
--   "insurance_fee": 0,              -- server tính theo tạm tính
--   "expected_subtotal": 3500000,    -- tạm tính server đã dùng để tính bảo hiểm; lệch giá DB thì báo PRICE_CHANGED
--   "lines": [ { "listing_id": "l-pkm-sv08-238-nm", "quantity": 1 } ]
-- }
-- Giá lấy từ DB, không tin giá gửi lên. Đơn mới chỉ GIỮ hàng (reserved), shop xác nhận mới trừ kho.
CREATE FUNCTION public.place_order(p_order jsonb)
RETURNS text
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
    v_today     date := (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
    v_line      record;
    v_listing   public.listings%ROWTYPE;
    v_subtotal  bigint := 0;
    v_ship      bigint := COALESCE((p_order->>'shipping_fee')::bigint, 0);
    v_ins       bigint := COALESCE((p_order->>'insurance_fee')::bigint, 0);
    v_seq       int;
    v_code      text;
    v_order_id  bigint;
BEGIN
    IF jsonb_typeof(p_order->'lines') IS DISTINCT FROM 'array' OR jsonb_array_length(p_order->'lines') = 0 THEN
        RAISE EXCEPTION 'EMPTY_CART';
    END IF;

    -- Khóa từng listing theo thứ tự id (tránh deadlock giữa 2 đơn), kiểm tra còn bán và đủ hàng.
    FOR v_line IN
        SELECT x.listing_id, SUM(x.quantity)::int AS quantity
        FROM jsonb_to_recordset(p_order->'lines') AS x(listing_id text, quantity int)
        GROUP BY x.listing_id
        ORDER BY x.listing_id
    LOOP
        -- Tối đa 4 mỗi dòng: MAX_QUANTITY_PER_LINE trong hooks/use-cart.ts
        IF v_line.quantity IS NULL OR v_line.quantity < 1 OR v_line.quantity > 4 THEN
            RAISE EXCEPTION 'INVALID_QUANTITY:%', v_line.listing_id;
        END IF;

        SELECT l.* INTO v_listing
        FROM public.listings l
        JOIN public.products p ON p.id = l.product_id
        WHERE l.id = v_line.listing_id AND l.is_active AND p.is_active
        FOR UPDATE OF l;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'LISTING_UNAVAILABLE:%', v_line.listing_id;
        END IF;
        IF v_listing.stock - v_listing.reserved < v_line.quantity THEN
            RAISE EXCEPTION 'OUT_OF_STOCK:%', v_line.listing_id;
        END IF;

        v_subtotal := v_subtotal + v_listing.price * v_line.quantity;
    END LOOP;

    IF (p_order->>'expected_subtotal')::bigint IS DISTINCT FROM v_subtotal THEN
        RAISE EXCEPTION 'PRICE_CHANGED';
    END IF;

    -- Mã đơn: số thứ tự trong ngày
    INSERT INTO public.order_code_counters AS c (day, last_number)
    VALUES (v_today, 1)
    ON CONFLICT (day) DO UPDATE SET last_number = c.last_number + 1
    RETURNING last_number INTO v_seq;
    IF v_seq > 999 THEN
        RAISE EXCEPTION 'TOO_MANY_ORDERS_TODAY';
    END IF;
    v_code := 'CV' || to_char(v_today, 'YYMMDD') || '-' || lpad(v_seq::text, 3, '0');

    INSERT INTO public.orders (
        order_code, user_id, ship_name, ship_phone, ship_email, ship_province, ship_address, customer_note,
        shipping_method, subtotal, shipping_fee, insurance_fee, total, payment_method
    )
    VALUES (
        v_code,
        NULLIF(p_order->>'user_id', '')::uuid,
        p_order->'recipient'->>'full_name',
        p_order->'recipient'->>'phone',
        NULLIF(p_order->'recipient'->>'email', ''),
        p_order->'recipient'->>'province',
        p_order->'recipient'->>'address',
        NULLIF(p_order->>'customer_note', ''),
        (p_order->>'shipping_method')::public.shipping_method,
        v_subtotal, v_ship, v_ins, v_subtotal + v_ship + v_ins,
        (p_order->>'payment_method')::public.payment_method
    )
    RETURNING id INTO v_order_id;

    -- Dòng hàng: spec giống cardSpecLine() trong lib/card.ts
    INSERT INTO public.order_items (order_id, listing_id, product_id, product_name, spec, condition, grade_label, unit_price, quantity)
    SELECT
        v_order_id, l.id, p.id, p.name,
        CASE
            WHEN pt.category = 'accessory' THEN pt.name
            ELSE concat_ws(' · ',
                     CASE WHEN starts_with(COALESCE(c.card_number, ''), s.code) THEN NULL ELSE s.code END,
                     NULLIF(c.card_number, ''),
                     p.language::text)
        END,
        l.condition,
        CASE WHEN p.grading_company IS NULL THEN NULL ELSE p.grading_company::text || ' ' || p.grade_score END,
        l.price,
        req.quantity
    FROM (
        SELECT x.listing_id, SUM(x.quantity)::int AS quantity
        FROM jsonb_to_recordset(p_order->'lines') AS x(listing_id text, quantity int)
        GROUP BY x.listing_id
    ) req
    JOIN public.listings      l  ON l.id = req.listing_id
    JOIN public.products      p  ON p.id = l.product_id
    JOIN public.product_types pt ON pt.id = p.type_id
    LEFT JOIN public.card_sets s ON s.id = p.set_id
    LEFT JOIN public.cards     c ON c.id = p.card_id;

    -- Giữ hàng
    UPDATE public.listings l
    SET reserved = l.reserved + req.quantity
    FROM (
        SELECT x.listing_id, SUM(x.quantity)::int AS quantity
        FROM jsonb_to_recordset(p_order->'lines') AS x(listing_id text, quantity int)
        GROUP BY x.listing_id
    ) req
    WHERE l.id = req.listing_id;

    INSERT INTO public.order_events (order_id, status, note) VALUES (v_order_id, 'pending', NULL);

    RETURN v_code;
END;
$$;

-- Đổi trạng thái đơn. Chỉ cho các bước trang quản trị có (components/admin/order-actions.tsx):
--   pending  -> packing    : shop xác nhận, TRỪ KHO (stock), bỏ giữ hàng (reserved), ghi 'sale'
--   packing  -> shipping   : bắt buộc mã vận đơn
--   shipping -> delivered  : đơn COD tự chuyển sang đã thanh toán
--   pending  -> cancelled  : bỏ giữ hàng
--   packing  -> cancelled  : trả lại kho, ghi 'return'
--   shipping / delivered -> returned : trả lại kho, ghi 'return'
-- p_note: ghi chú cho mốc lịch sử (app soạn: "Shop đã xác nhận đơn.", "Đã giao cho GHN, mã vận đơn ...", lý do hủy...).
CREATE FUNCTION public.change_order_status(
    p_code      text,
    p_status    public.order_status,
    p_note      text DEFAULT NULL,
    p_tracking  text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
    v_order  public.orders%ROWTYPE;
    v_step   text;
BEGIN
    SELECT * INTO v_order FROM public.orders WHERE order_code = p_code FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'ORDER_NOT_FOUND';
    END IF;

    v_step := v_order.status::text || '>' || p_status::text;
    IF v_step <> ALL (ARRAY[
        'pending>packing', 'packing>shipping', 'shipping>delivered',
        'pending>cancelled', 'packing>cancelled', 'shipping>returned', 'delivered>returned'
    ]) THEN
        RAISE EXCEPTION 'INVALID_TRANSITION';
    END IF;

    IF v_step = 'packing>shipping' AND NULLIF(btrim(p_tracking), '') IS NULL THEN
        RAISE EXCEPTION 'TRACKING_REQUIRED';
    END IF;

    -- Khóa các listing của đơn theo thứ tự id trước khi sửa kho
    PERFORM 1 FROM public.listings
    WHERE id IN (SELECT listing_id FROM public.order_items WHERE order_id = v_order.id)
    ORDER BY id
    FOR UPDATE;

    IF v_step = 'pending>packing' THEN
        UPDATE public.listings l
        SET stock = l.stock - i.quantity, reserved = l.reserved - i.quantity
        FROM (SELECT listing_id, SUM(quantity)::int AS quantity
              FROM public.order_items WHERE order_id = v_order.id GROUP BY listing_id) i
        WHERE l.id = i.listing_id;

        INSERT INTO public.inventory_transactions (listing_id, type, quantity, order_id, note)
        SELECT listing_id, 'sale'::public.inv_txn_type, -SUM(quantity)::int, v_order.id, 'Đơn ' || v_order.order_code
        FROM public.order_items WHERE order_id = v_order.id GROUP BY listing_id;

    ELSIF v_step = 'pending>cancelled' THEN
        UPDATE public.listings l
        SET reserved = l.reserved - i.quantity
        FROM (SELECT listing_id, SUM(quantity)::int AS quantity
              FROM public.order_items WHERE order_id = v_order.id GROUP BY listing_id) i
        WHERE l.id = i.listing_id;

    ELSIF v_step IN ('packing>cancelled', 'shipping>returned', 'delivered>returned') THEN
        UPDATE public.listings l
        SET stock = l.stock + i.quantity
        FROM (SELECT listing_id, SUM(quantity)::int AS quantity
              FROM public.order_items WHERE order_id = v_order.id GROUP BY listing_id) i
        WHERE l.id = i.listing_id;

        INSERT INTO public.inventory_transactions (listing_id, type, quantity, order_id, note)
        SELECT listing_id, 'return'::public.inv_txn_type, SUM(quantity)::int, v_order.id,
               CASE WHEN p_status = 'cancelled' THEN 'Hủy đơn ' ELSE 'Hoàn đơn ' END || v_order.order_code
        FROM public.order_items WHERE order_id = v_order.id GROUP BY listing_id;
    END IF;

    UPDATE public.orders
    SET status          = p_status,
        tracking_number = CASE WHEN v_step = 'packing>shipping' THEN btrim(p_tracking) ELSE tracking_number END,
        payment_status  = CASE WHEN v_step = 'shipping>delivered' AND payment_method = 'cod' THEN 'paid' ELSE payment_status END,
        paid_at         = CASE WHEN v_step = 'shipping>delivered' AND payment_method = 'cod' THEN now() ELSE paid_at END
    WHERE id = v_order.id;

    INSERT INTO public.order_events (order_id, status, note)
    VALUES (v_order.id, p_status, NULLIF(btrim(p_note), ''));
END;
$$;

-- Đổi trạng thái thanh toán (trang quản trị):
--   paid     : đơn chưa thanh toán, không phải COD, chưa hủy / hoàn (COD tự chuyển khi giao xong)
--   refunded : đơn đã thanh toán và đã hủy / hoàn
CREATE FUNCTION public.set_payment_status(p_code text, p_status public.payment_status)
RETURNS void
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
    v_order public.orders%ROWTYPE;
BEGIN
    SELECT * INTO v_order FROM public.orders WHERE order_code = p_code FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'ORDER_NOT_FOUND';
    END IF;

    IF p_status = 'paid'
       AND v_order.payment_status = 'unpaid'
       AND v_order.payment_method <> 'cod'
       AND v_order.status NOT IN ('cancelled', 'returned') THEN
        UPDATE public.orders SET payment_status = 'paid', paid_at = now() WHERE id = v_order.id;
    ELSIF p_status = 'refunded'
       AND v_order.payment_status = 'paid'
       AND v_order.status IN ('cancelled', 'returned') THEN
        UPDATE public.orders SET payment_status = 'refunded' WHERE id = v_order.id;
    ELSE
        RAISE EXCEPTION 'INVALID_PAYMENT_CHANGE';
    END IF;
END;
$$;

-- Chỉ server (service_role) được gọi 3 hàm trên. Mặc định Postgres / Supabase cho mọi role EXECUTE.
REVOKE EXECUTE ON FUNCTION public.place_order(jsonb)                                   FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.change_order_status(text, public.order_status, text, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.set_payment_status(text, public.payment_status)      FROM PUBLIC, anon, authenticated;
GRANT  EXECUTE ON FUNCTION public.place_order(jsonb)                                   TO service_role;
GRANT  EXECUTE ON FUNCTION public.change_order_status(text, public.order_status, text, text) TO service_role;
GRANT  EXECUTE ON FUNCTION public.set_payment_status(text, public.payment_status)      TO service_role;

-- ---------------------------------------------------------------------
-- 7. PHÂN QUYỀN (RLS) – BẬT CHO MỌI BẢNG
-- ---------------------------------------------------------------------
-- Khóa publishable lộ ra trình duyệt nên mọi bảng đều bật RLS: bảng nào không có policy cho
-- một thao tác thì thao tác đó bị chặn. Khóa secret (service_role, chỉ dùng ở server) bỏ qua RLS.
-- Gọi hàm trong policy qua (SELECT ...) để Postgres tính 1 lần mỗi câu lệnh, không phải mỗi dòng.

ALTER TABLE games                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE card_sets              ENABLE ROW LEVEL SECURITY;
ALTER TABLE cards                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_types          ENABLE ROW LEVEL SECURITY;
ALTER TABLE products               ENABLE ROW LEVEL SECURITY;
ALTER TABLE listings               ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_history          ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles               ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items             ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items            ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_events           ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_code_counters    ENABLE ROW LEVEL SECURITY;  -- không có policy: chỉ hàm place_order dùng
ALTER TABLE inventory_transactions ENABLE ROW LEVEL SECURITY;

-- 7a. Danh mục: ai cũng xem được (kể cả chưa đăng nhập), chỉ nhân viên / quản trị được sửa.
-- Mỗi thao tác ghi 1 policy riêng (không dùng FOR ALL) để SELECT chỉ có 1 policy.

CREATE POLICY games_select_all   ON games FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY games_insert_staff ON games FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_staff()));
CREATE POLICY games_update_staff ON games FOR UPDATE TO authenticated USING ((SELECT public.is_staff())) WITH CHECK ((SELECT public.is_staff()));
CREATE POLICY games_delete_staff ON games FOR DELETE TO authenticated USING ((SELECT public.is_staff()));

CREATE POLICY card_sets_select_all   ON card_sets FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY card_sets_insert_staff ON card_sets FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_staff()));
CREATE POLICY card_sets_update_staff ON card_sets FOR UPDATE TO authenticated USING ((SELECT public.is_staff())) WITH CHECK ((SELECT public.is_staff()));
CREATE POLICY card_sets_delete_staff ON card_sets FOR DELETE TO authenticated USING ((SELECT public.is_staff()));

CREATE POLICY cards_select_all   ON cards FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY cards_insert_staff ON cards FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_staff()));
CREATE POLICY cards_update_staff ON cards FOR UPDATE TO authenticated USING ((SELECT public.is_staff())) WITH CHECK ((SELECT public.is_staff()));
CREATE POLICY cards_delete_staff ON cards FOR DELETE TO authenticated USING ((SELECT public.is_staff()));

-- product_types, products, listings: khách chỉ thấy hàng đang bán (is_active), nhân viên thấy cả hàng đã ẩn.
-- Sản phẩm / listing đã có trong đơn không xóa được (khóa ngoại): hãy ẩn (is_active = FALSE).
CREATE POLICY product_types_select_active ON product_types FOR SELECT TO anon, authenticated USING (is_active OR (SELECT public.is_staff()));
CREATE POLICY product_types_insert_staff  ON product_types FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_staff()));
CREATE POLICY product_types_update_staff  ON product_types FOR UPDATE TO authenticated USING ((SELECT public.is_staff())) WITH CHECK ((SELECT public.is_staff()));
CREATE POLICY product_types_delete_staff  ON product_types FOR DELETE TO authenticated USING ((SELECT public.is_staff()));

CREATE POLICY products_select_active ON products FOR SELECT TO anon, authenticated USING (is_active OR (SELECT public.is_staff()));
CREATE POLICY products_insert_staff  ON products FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_staff()));
CREATE POLICY products_update_staff  ON products FOR UPDATE TO authenticated USING ((SELECT public.is_staff())) WITH CHECK ((SELECT public.is_staff()));
CREATE POLICY products_delete_staff  ON products FOR DELETE TO authenticated USING ((SELECT public.is_staff()));

-- Khách không sửa được tồn kho: giữ hàng / trừ kho chỉ qua các hàm ở phần 6.
CREATE POLICY listings_select_active ON listings FOR SELECT TO anon, authenticated USING (is_active OR (SELECT public.is_staff()));
CREATE POLICY listings_insert_staff  ON listings FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_staff()));
CREATE POLICY listings_update_staff  ON listings FOR UPDATE TO authenticated USING ((SELECT public.is_staff())) WITH CHECK ((SELECT public.is_staff()));
CREATE POLICY listings_delete_staff  ON listings FOR DELETE TO authenticated USING ((SELECT public.is_staff()));

CREATE POLICY price_history_select_all   ON price_history FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY price_history_insert_staff ON price_history FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_staff()));
CREATE POLICY price_history_update_staff ON price_history FOR UPDATE TO authenticated USING ((SELECT public.is_staff())) WITH CHECK ((SELECT public.is_staff()));
CREATE POLICY price_history_delete_staff ON price_history FOR DELETE TO authenticated USING ((SELECT public.is_staff()));

-- 7b. Lịch sử kho: có giá vốn (unit_cost) nên chỉ nhân viên xem được.
-- Chỉ thêm, không sửa / xóa: nhập sai thì ghi thêm 1 dòng adjustment để còn dấu vết.
CREATE POLICY inventory_transactions_select_staff ON inventory_transactions FOR SELECT TO authenticated USING ((SELECT public.is_staff()));
CREATE POLICY inventory_transactions_insert_staff ON inventory_transactions FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_staff()));

-- 7c. Người dùng & đơn hàng: khách chỉ đọc / sửa được dữ liệu của chính mình.

-- profiles: RLS chỉ lọc theo dòng, nên giới hạn thêm theo cột:
--   * không ai tự đổi được role / note của mình
--   * khách không đọc được note  =>  app phải select cột cụ thể, KHÔNG dùng select('*')
REVOKE ALL ON profiles FROM anon, authenticated;
GRANT SELECT (id, full_name, phone, address, role, marketing_opt_in) ON profiles TO authenticated;
GRANT UPDATE (full_name, phone, address, marketing_opt_in)           ON profiles TO authenticated;

CREATE POLICY profiles_select_own_or_staff ON profiles
    FOR SELECT TO authenticated
    USING (id = (SELECT auth.uid()) OR (SELECT public.is_staff()));

CREATE POLICY profiles_update_own ON profiles
    FOR UPDATE TO authenticated
    USING (id = (SELECT auth.uid()))
    WITH CHECK (id = (SELECT auth.uid()));

-- cart_items: khách đăng nhập tự quản giỏ của mình
CREATE POLICY cart_items_own ON cart_items
    FOR ALL TO authenticated
    USING (user_id = (SELECT auth.uid()))
    WITH CHECK (user_id = (SELECT auth.uid()));

-- orders / order_items / order_events: chỉ đọc; tạo và sửa đơn đi qua các hàm ở phần 6
CREATE POLICY orders_select_own_or_staff ON orders
    FOR SELECT TO authenticated
    USING (user_id = (SELECT auth.uid()) OR (SELECT public.is_staff()));

CREATE POLICY order_items_select_own_or_staff ON order_items
    FOR SELECT TO authenticated
    USING (
        (SELECT public.is_staff())
        OR EXISTS (
            SELECT 1 FROM orders o
            WHERE o.id = order_items.order_id AND o.user_id = (SELECT auth.uid())
        )
    );

CREATE POLICY order_events_select_own_or_staff ON order_events
    FOR SELECT TO authenticated
    USING (
        (SELECT public.is_staff())
        OR EXISTS (
            SELECT 1 FROM orders o
            WHERE o.id = order_events.order_id AND o.user_id = (SELECT auth.uid())
        )
    );

-- ---------------------------------------------------------------------
-- 8. VIEW CHO TRANG QUẢN TRỊ /admin/users
-- ---------------------------------------------------------------------
-- Gộp profiles + auth.users + thống kê đơn, khớp model User của app (models/user.model.ts).
-- View đọc auth.users nên CHỈ cấp cho service_role; server phải kiểm tra
-- người gọi là nhân viên / quản trị trước khi đọc.
CREATE VIEW user_overview AS
SELECT
    p.id,
    p.full_name,
    u.email,
    p.phone,
    p.address,
    p.role,
    CASE
        WHEN u.banned_until > now()                                        THEN 'locked'
        WHEN u.email_confirmed_at IS NULL AND u.phone_confirmed_at IS NULL THEN 'unverified'
        ELSE 'active'
    END                                                 AS status,          -- UserStatus
    COALESCE(u.raw_app_meta_data->>'provider', 'email') AS sign_up_method,  -- email | phone | google | facebook
    p.marketing_opt_in,
    p.note,
    COALESCE(s.order_count, 0)                          AS order_count,     -- mọi đơn
    COALESCE(s.total_spent, 0)                          AS total_spent,     -- chỉ đơn đã giao
    u.created_at,
    u.last_sign_in_at
FROM profiles p
JOIN auth.users u ON u.id = p.id
LEFT JOIN (
    SELECT user_id,
           COUNT(*)                                       AS order_count,
           SUM(total) FILTER (WHERE status = 'delivered') AS total_spent
    FROM orders
    WHERE user_id IS NOT NULL
    GROUP BY user_id
) s ON s.user_id = p.id;

REVOKE ALL ON user_overview FROM PUBLIC, anon, authenticated;
GRANT SELECT ON user_overview TO service_role;

-- ---------------------------------------------------------------------
-- 9. TẠO PROFILE CHO TÀI KHOẢN ĐÃ CÓ TỪ TRƯỚC
-- ---------------------------------------------------------------------
-- Trigger chỉ chạy cho tài khoản mới; khi chạy lại schema trên project đã có user thì bù profile
-- (role về customer: nâng lại quyền admin bằng UPDATE profiles SET role = 'admin' ...).
INSERT INTO public.profiles (id, full_name)
SELECT id, left(COALESCE(NULLIF(raw_user_meta_data->>'full_name', ''), NULLIF(raw_user_meta_data->>'name', '')), 150)
FROM auth.users
ON CONFLICT (id) DO NOTHING;
