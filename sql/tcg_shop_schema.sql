-- =====================================================================
--  CSDL WEB BÁN & QUẢN LÝ THẺ BÀI – BẢN TINH GỌN (10 bảng + 1 view)
--  PostgreSQL trên Supabase (dùng schema `auth` và hàm auth.uid() của Supabase)
--  Hỗ trợ: nhiều game, thẻ lẻ, pack, box (tách box ra pack lẻ)
--
--  Tài khoản: Supabase Auth giữ email, mật khẩu, số điện thoại đăng nhập OTP,
--  xác minh, đăng nhập Google/Facebook, lần đăng nhập cuối, khóa (ban) trong auth.users.
--  Bảng `profiles` chỉ giữ phần của shop, khóa chính = auth.users.id (UUID).
--  Không lưu lại email / mật khẩu ở schema public.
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

-- Hồ sơ người dùng: 1–1 với auth.users, tự tạo bằng trigger khi đăng ký (xem phần TRIGGER).
-- Email, ngày đăng ký, lần đăng nhập cuối, cách đăng ký, xác minh, khóa: đọc từ auth.users
-- (view user_overview gom sẵn cho trang quản trị).
CREATE TABLE profiles (
    id                UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name         VARCHAR(150),
    phone             VARCHAR(20),                      -- số liên hệ giao hàng, dạng 0901234567
    address           TEXT,                             -- địa chỉ giao hàng mặc định
    role              user_role NOT NULL DEFAULT 'CUSTOMER',
    marketing_opt_in  BOOLEAN   NOT NULL DEFAULT FALSE, -- nhận email khi mở bán set mới
    note              TEXT                              -- ghi chú nội bộ của shop, khách KHÔNG đọc được
);

-- Giỏ hàng (khách chưa đăng nhập thì giữ giỏ ở trình duyệt)
CREATE TABLE cart_items (
    user_id     UUID NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
    product_id  INT  NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity    INT NOT NULL CHECK (quantity > 0),
    added_at    TIMESTAMPTZ DEFAULT now(),
    PRIMARY KEY (user_id, product_id)
);

-- Đơn hàng (gồm luôn thông tin giao hàng và thanh toán)
CREATE TABLE orders (
    id              BIGSERIAL PRIMARY KEY,
    order_code      VARCHAR(30) NOT NULL UNIQUE,
    user_id         UUID REFERENCES profiles(id) ON DELETE SET NULL, -- NULL = khách vãng lai / tài khoản đã xóa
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

-- ---------------------------------------------------------------------
-- 4. TRIGGER: TỰ TẠO PROFILE KHI CÓ TÀI KHOẢN MỚI
-- ---------------------------------------------------------------------
-- Chạy cho mọi cách đăng ký: email, OTP số điện thoại, Google, Facebook.
-- App gửi kèm khi đăng ký email:
--   supabase.auth.signUp({ email, password,
--     options: { data: { full_name, phone, marketing_opt_in } } })
-- raw_user_meta_data do NGƯỜI DÙNG tự gửi: chỉ lấy tên, số điện thoại, tùy chọn email,
-- tuyệt đối không lấy role từ đây (role luôn là mặc định CUSTOMER).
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
CREATE FUNCTION public.is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = (SELECT auth.uid()) AND role IN ('STAFF', 'ADMIN')
    );
$$;

-- ---------------------------------------------------------------------
-- 5. PHÂN QUYỀN (RLS) – BẬT CHO MỌI BẢNG
-- ---------------------------------------------------------------------
-- Khóa anon/authenticated lộ ra trình duyệt nên mọi bảng đều bật RLS: bảng nào
-- không có policy cho một thao tác thì thao tác đó bị chặn.
-- Khóa service_role (chỉ dùng ở server) bỏ qua RLS: dùng cho tạo đơn, trừ kho,
-- đổi trạng thái đơn, đổi role, ghi note, khóa tài khoản
-- (auth.admin.updateUserById(id, { ban_duration })).
-- Gọi hàm trong policy qua (SELECT ...) để Postgres tính 1 lần mỗi câu lệnh, không phải mỗi dòng.

ALTER TABLE games                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE card_sets              ENABLE ROW LEVEL SECURITY;
ALTER TABLE cards                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_types          ENABLE ROW LEVEL SECURITY;
ALTER TABLE products               ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles               ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items             ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items            ENABLE ROW LEVEL SECURITY;

-- 5a. Danh mục: ai cũng xem được (kể cả chưa đăng nhập), chỉ nhân viên / quản trị được sửa.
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

-- product_types, products: khách chỉ thấy loại / sản phẩm đang bán (is_active),
-- nhân viên thấy cả hàng đã ẩn. Xóa sản phẩm đã có trong đơn sẽ bị khóa ngoại chặn: hãy ẩn (is_active = FALSE).
CREATE POLICY product_types_select_active ON product_types FOR SELECT TO anon, authenticated USING (is_active OR (SELECT public.is_staff()));
CREATE POLICY product_types_insert_staff  ON product_types FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_staff()));
CREATE POLICY product_types_update_staff  ON product_types FOR UPDATE TO authenticated USING ((SELECT public.is_staff())) WITH CHECK ((SELECT public.is_staff()));
CREATE POLICY product_types_delete_staff  ON product_types FOR DELETE TO authenticated USING ((SELECT public.is_staff()));

-- Khách không có quyền UPDATE products: trừ tồn kho / giữ hàng khi đặt đơn đi qua server hoặc hàm rpc.
CREATE POLICY products_select_active ON products FOR SELECT TO anon, authenticated USING (is_active OR (SELECT public.is_staff()));
CREATE POLICY products_insert_staff  ON products FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_staff()));
CREATE POLICY products_update_staff  ON products FOR UPDATE TO authenticated USING ((SELECT public.is_staff())) WITH CHECK ((SELECT public.is_staff()));
CREATE POLICY products_delete_staff  ON products FOR DELETE TO authenticated USING ((SELECT public.is_staff()));

-- 5b. Lịch sử kho: có giá vốn (unit_cost) nên chỉ nhân viên xem được.
-- Chỉ thêm, không sửa / xóa: nhập sai thì ghi thêm 1 dòng ADJUSTMENT để còn dấu vết.
CREATE POLICY inventory_transactions_select_staff ON inventory_transactions FOR SELECT TO authenticated USING ((SELECT public.is_staff()));
CREATE POLICY inventory_transactions_insert_staff ON inventory_transactions FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_staff()));

-- 5c. Người dùng & đơn hàng: khách chỉ đọc / sửa được dữ liệu của chính mình.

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

-- orders / order_items: chỉ đọc; tạo và sửa đơn đi qua server (service_role) hoặc hàm rpc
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

-- ---------------------------------------------------------------------
-- 6. VIEW CHO TRANG QUẢN TRỊ /admin/users
-- ---------------------------------------------------------------------
-- Gộp profiles + auth.users + thống kê đơn, khớp model User của app
-- (status / sign_up_method viết thường như constants/users.ts).
-- View đọc auth.users nên CHỈ cấp cho service_role; server phải kiểm tra
-- người gọi là quản trị (public.is_staff() / role trong profiles) trước khi đọc.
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
    END                                                 AS status,
    COALESCE(u.raw_app_meta_data->>'provider', 'email') AS sign_up_method, -- email | phone | google | facebook
    p.marketing_opt_in,
    p.note,
    COALESCE(s.order_count, 0)                          AS order_count,
    COALESCE(s.total_spent, 0)                          AS total_spent,     -- chỉ tính đơn COMPLETED
    u.created_at,
    u.last_sign_in_at
FROM profiles p
JOIN auth.users u ON u.id = p.id
LEFT JOIN (
    SELECT user_id,
           COUNT(*)                                     AS order_count,
           SUM(total) FILTER (WHERE status = 'COMPLETED') AS total_spent
    FROM orders
    WHERE user_id IS NOT NULL
    GROUP BY user_id
) s ON s.user_id = p.id;

REVOKE ALL ON user_overview FROM PUBLIC, anon, authenticated;
GRANT SELECT ON user_overview TO service_role;
