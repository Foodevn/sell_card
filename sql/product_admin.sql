-- =====================================================================
--  QUẢN LÝ SẢN PHẨM & KHO (trang /admin/products)
--
--  Chạy trong Supabase Dashboard > SQL Editor SAU tcg_shop_schema.sql.
--  Không xóa hay sửa dữ liệu có sẵn, chạy lại nhiều lần được: database đang dùng chỉ cần chạy thêm file này.
--
--  Mỗi hàm là một giao dịch: sản phẩm, lựa chọn bán, lịch sử kho và lịch sử giá luôn khớp nhau.
--  Chỉ server gọi (service_role), sau khi app đã kiểm tra người gọi là nhân viên (assertStaff).
--  Lỗi nghiệp vụ: RAISE EXCEPTION 'MÃ' hoặc 'MÃ:chi tiết', app dịch sang tiếng Việt
--  (sell_card_web/src/services/product.service.ts).
-- =====================================================================

BEGIN;

-- Sản phẩm đang bán phải có ít nhất một lựa chọn đang bán (không thì trang sản phẩm không có giá).
CREATE OR REPLACE FUNCTION public.assert_product_sellable(p_product_id text)
RETURNS void
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    IF EXISTS (SELECT 1 FROM public.products WHERE id = p_product_id AND is_active)
       AND NOT EXISTS (SELECT 1 FROM public.listings WHERE product_id = p_product_id AND is_active) THEN
        RAISE EXCEPTION 'NO_ACTIVE_LISTING';
    END IF;
END;
$$;

-- Lịch sử giá của thẻ lẻ theo dõi MỘT tình trạng cố định (tốt nhất lúc thêm sản phẩm). Không cố định thì ẩn NM hay
-- thêm NM sau LP sẽ làm biểu đồ nhảy giá dù không có giá nào đổi. NULL: hàng không bán theo tình trạng.
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS price_condition public.card_condition;
UPDATE public.products p
SET price_condition = (SELECT min(l.condition) FROM public.listings l WHERE l.product_id = p.id)
WHERE p.price_condition IS NULL;

-- Ghi giá tháng này vào biểu đồ, theo tình trạng đang theo dõi. Tình trạng đó đang ẩn thì giữ nguyên giá đã ghi.
CREATE OR REPLACE FUNCTION public.record_product_price(p_product_id text)
RETURNS void
LANGUAGE sql
SET search_path = ''
AS $$
    UPDATE public.products p
    SET price_condition = (SELECT min(l.condition) FROM public.listings l WHERE l.product_id = p.id)
    WHERE p.id = p_product_id AND p.price_condition IS NULL;

    INSERT INTO public.price_history (product_id, month, price)
    SELECT l.product_id, date_trunc('month', now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, l.price
    FROM public.listings l
    JOIN public.products p ON p.id = l.product_id
    WHERE l.product_id = p_product_id AND l.is_active AND l.condition IS NOT DISTINCT FROM p.price_condition
    ON CONFLICT (product_id, month) DO UPDATE SET price = EXCLUDED.price;
$$;

-- Thêm (id null) hoặc sửa thông tin sản phẩm. Trả về id sản phẩm.
-- {
--   "id": null, "slug": "sv08-238-191-pikachu-ex",   -- slug: id gợi ý khi thêm, trùng thì thêm -2, -3...
--   "type_code": "SINGLE", "name": "Pikachu ex",
--   "set_id": 1,                                     -- hoặc "new_set": {"game","code","name","release_date"}
--   "card_number": "238/191", "rarity": "...",       -- thẻ lẻ, thẻ đã chấm điểm
--   "language": "EN", "finish": "holo", "first_edition": false,
--   "grading_company": null, "grade_score": null, "cert_number": null,
--   "listings": [{"condition": "NM", "price": 3500000, "stock": 2, "unit_cost": null}]  -- chỉ khi thêm
-- }
CREATE OR REPLACE FUNCTION public.save_product(p_product jsonb)
RETURNS text
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
    v_id        text := p_product->>'id';
    v_slug      text := p_product->>'slug';
    v_new       boolean := p_product->>'id' IS NULL;
    v_type      public.product_types%ROWTYPE;
    v_category  public.product_category;
    v_set_id    int := (p_product->>'set_id')::int;
    v_new_set   jsonb := NULLIF(p_product->'new_set', 'null'::jsonb);
    v_card_id   int;
    v_group     text;
    v_old_card  int;
    v_old_group text;
    v_language  public.card_language := COALESCE((p_product->>'language')::public.card_language, 'EN');
    v_finish    public.card_finish := COALESCE((p_product->>'finish')::public.card_finish, 'normal');
    v_first     boolean := COALESCE((p_product->>'first_edition')::boolean, FALSE);
    v_company   public.grading_company := (p_product->>'grading_company')::public.grading_company;
    v_score     text := p_product->>'grade_score';
    v_cert      text := p_product->>'cert_number';
    v_duplicate text;
    v_listing   record;
    v_n         int := 1;
BEGIN
    SELECT * INTO v_type FROM public.product_types WHERE code = p_product->>'type_code';
    IF NOT FOUND THEN
        RAISE EXCEPTION 'TYPE_NOT_FOUND';
    END IF;

    IF NOT v_new THEN
        SELECT t.category, p.card_id, p.print_group INTO v_category, v_old_card, v_old_group
        FROM public.products p JOIN public.product_types t ON t.id = p.type_id
        WHERE p.id = v_id
        FOR UPDATE OF p;
        IF NOT FOUND THEN
            RAISE EXCEPTION 'PRODUCT_NOT_FOUND';
        END IF;
        IF v_category <> v_type.category THEN
            RAISE EXCEPTION 'CATEGORY_CHANGED';
        END IF;
    END IF;

    -- Set
    IF v_type.category = 'accessory' THEN
        v_set_id := NULL;
    ELSIF v_new_set IS NOT NULL THEN
        INSERT INTO public.card_sets (game_id, code, name, release_date)
        SELECT g.id, v_new_set->>'code', v_new_set->>'name', (v_new_set->>'release_date')::date
        FROM public.games g WHERE g.slug = v_new_set->>'game'
        ON CONFLICT (game_id, code) DO NOTHING
        RETURNING id INTO v_set_id;
        IF v_set_id IS NULL THEN
            RAISE EXCEPTION 'SET_EXISTS';
        END IF;
    ELSIF NOT EXISTS (SELECT 1 FROM public.card_sets WHERE id = v_set_id) THEN
        RAISE EXCEPTION 'SET_NOT_FOUND';
    END IF;

    -- Lá bài gốc: dùng lại nếu đã có, không sửa lá đang dùng chung với sản phẩm khác.
    IF v_type.category IN ('single', 'graded') THEN
        INSERT INTO public.cards (set_id, card_number, rarity, name)
        VALUES (v_set_id, p_product->>'card_number', p_product->>'rarity', p_product->>'name')
        ON CONFLICT (set_id, card_number, rarity) DO NOTHING;
        SELECT id INTO v_card_id FROM public.cards
        WHERE set_id = v_set_id AND card_number = p_product->>'card_number' AND rarity = p_product->>'rarity';
    END IF;

    IF v_type.category <> 'graded' THEN
        v_company := NULL; v_score := NULL; v_cert := NULL;
    ELSIF v_company IS NULL OR v_score IS NULL OR v_cert IS NULL THEN
        RAISE EXCEPTION 'GRADE_REQUIRED';
    END IF;

    -- Cùng lá, cùng bản in thì chỉ một trang sản phẩm (thêm tình trạng ở trang đó). Slab: trùng số chứng nhận.
    SELECT p.id INTO v_duplicate
    FROM public.products p JOIN public.product_types t ON t.id = p.type_id
    WHERE p.id IS DISTINCT FROM v_id AND t.category = v_type.category
      AND ((v_type.category = 'single' AND p.card_id = v_card_id AND p.language = v_language
            AND p.finish = v_finish AND p.first_edition = v_first)
        OR (v_type.category = 'graded' AND p.grading_company = v_company AND p.cert_number = v_cert))
    LIMIT 1;
    IF v_duplicate IS NOT NULL THEN
        RAISE EXCEPTION 'DUPLICATE_PRODUCT:%', v_duplicate;
    END IF;

    -- Bản in khác / slab của cùng lá hiện ở "Phiên bản khác" nhờ chung print_group.
    SELECT print_group INTO v_group
    FROM public.products WHERE card_id = v_card_id AND id IS DISTINCT FROM v_id
    ORDER BY created_at LIMIT 1;

    IF NOT v_new THEN
        IF v_card_id IS NOT DISTINCT FROM v_old_card THEN
            v_group := v_old_group;
        ELSIF v_group IS NULL THEN
            -- Sửa sang lá chưa có sản phẩm nào: tách khỏi lá cũ, trừ khi nhóm đang nối nhiều lá khác nhau
            -- (bản EN - bản JP nối tay), lúc đó coi như chỉ sửa lỗi gõ và giữ nhóm.
            v_group := CASE WHEN EXISTS (
                SELECT 1 FROM public.products
                WHERE print_group = v_old_group AND id <> v_id AND card_id IS DISTINCT FROM v_old_card
            ) THEN v_old_group ELSE 'card-' || v_card_id END;
        END IF;

        UPDATE public.products
        SET print_group = v_group, type_id = v_type.id, set_id = v_set_id, card_id = v_card_id, name = p_product->>'name',
            language = v_language, finish = v_finish, first_edition = v_first,
            grading_company = v_company, grade_score = v_score, cert_number = v_cert
        WHERE id = v_id;
        RETURN v_id;
    END IF;

    v_id := v_slug;
    WHILE EXISTS (SELECT 1 FROM public.products WHERE id = v_id) LOOP
        v_n := v_n + 1;
        v_id := v_slug || '-' || v_n;
    END LOOP;

    INSERT INTO public.products (id, type_id, set_id, card_id, name, language, finish, first_edition, print_group,
                                 grading_company, grade_score, cert_number)
    VALUES (v_id, v_type.id, v_set_id, v_card_id, p_product->>'name', v_language, v_finish, v_first,
            COALESCE(v_group, v_id), v_company, v_score, v_cert);

    FOR v_listing IN
        SELECT * FROM jsonb_to_recordset(p_product->'listings')
            AS x(condition public.card_condition, price bigint, stock int, unit_cost bigint)
        ORDER BY condition  -- tình trạng tốt nhất trước: record_product_price theo dõi giá của nó
    LOOP
        PERFORM public.save_listing(v_id, v_listing.condition, v_listing.price, TRUE);
        IF v_listing.stock > 0 THEN
            PERFORM public.adjust_stock(v_id, l.id, 'purchase', v_listing.stock, v_listing.unit_cost, 'Nhập hàng đầu kỳ')
            FROM public.listings l
            WHERE l.product_id = v_id AND l.condition IS NOT DISTINCT FROM v_listing.condition;
        END IF;
    END LOOP;

    PERFORM public.assert_product_sellable(v_id);
    RETURN v_id;
END;
$$;

-- Thêm tình trạng mới, hoặc đổi giá / ẩn / mở bán lại tình trạng đã có. Không đụng tới tồn kho.
CREATE OR REPLACE FUNCTION public.save_listing(
    p_product_id text,
    p_condition  public.card_condition,
    p_price      bigint,
    p_is_active  boolean
)
RETURNS void
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
    v_category public.product_category;
BEGIN
    SELECT t.category INTO v_category
    FROM public.products p JOIN public.product_types t ON t.id = p.type_id
    WHERE p.id = p_product_id
    FOR UPDATE OF p;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'PRODUCT_NOT_FOUND';
    END IF;
    -- Chỉ thẻ lẻ bán theo tình trạng.
    IF (v_category = 'single') <> (p_condition IS NOT NULL) THEN
        RAISE EXCEPTION 'INVALID_CONDITION';
    END IF;

    UPDATE public.listings SET price = p_price, is_active = p_is_active
    WHERE product_id = p_product_id AND condition IS NOT DISTINCT FROM p_condition;
    IF NOT FOUND THEN
        INSERT INTO public.listings (id, product_id, condition, price, is_active)
        VALUES ('l-' || p_product_id || COALESCE('-' || lower(p_condition::text), ''),
                p_product_id, p_condition, p_price, p_is_active);
    END IF;

    PERFORM public.assert_product_sellable(p_product_id);
    PERFORM public.record_product_price(p_product_id);
END;
$$;

-- Nhập hàng (purchase, số dương) hoặc điều chỉnh sau kiểm kho (adjustment, dương / âm).
-- Cộng / trừ vào tồn hiện tại, không ghi đè, nên không làm mất đơn vừa đặt cùng lúc.
-- Thẻ đã chấm điểm: mỗi số chứng nhận là một món duy nhất nên tồn tối đa 1.
CREATE OR REPLACE FUNCTION public.adjust_stock(
    p_product_id text,
    p_listing_id text,
    p_type       text,
    p_quantity   int,
    p_unit_cost  bigint DEFAULT NULL,
    p_note       text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
    v_listing public.listings%ROWTYPE;
BEGIN
    IF p_quantity = 0 OR p_type NOT IN ('purchase', 'adjustment') OR (p_type = 'purchase' AND p_quantity < 0) THEN
        RAISE EXCEPTION 'INVALID_QUANTITY';
    END IF;

    SELECT * INTO v_listing FROM public.listings
    WHERE id = p_listing_id AND product_id = p_product_id
    FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'LISTING_NOT_FOUND';
    END IF;
    IF p_quantity > 0 AND v_listing.stock + p_quantity > 1 AND EXISTS (
        SELECT 1 FROM public.products p JOIN public.product_types t ON t.id = p.type_id
        WHERE p.id = p_product_id AND t.category = 'graded'
    ) THEN
        RAISE EXCEPTION 'SLAB_SINGLE';
    END IF;
    -- Không bớt vào phần đang giữ cho đơn chờ xác nhận.
    IF v_listing.stock + p_quantity < v_listing.reserved THEN
        RAISE EXCEPTION 'STOCK_TOO_LOW:%', v_listing.stock - v_listing.reserved;
    END IF;

    UPDATE public.listings SET stock = stock + p_quantity WHERE id = p_listing_id;
    INSERT INTO public.inventory_transactions (listing_id, type, quantity, unit_cost, note)
    VALUES (p_listing_id, p_type::public.inv_txn_type, p_quantity, p_unit_cost, NULLIF(btrim(p_note), ''));
END;
$$;

-- Ẩn / mở bán cả sản phẩm (không xóa: đơn cũ còn trỏ tới).
CREATE OR REPLACE FUNCTION public.set_product_active(p_product_id text, p_is_active boolean)
RETURNS void
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    UPDATE public.products SET is_active = p_is_active WHERE id = p_product_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'PRODUCT_NOT_FOUND';
    END IF;
    PERFORM public.assert_product_sellable(p_product_id);
END;
$$;

-- Mặc định Postgres / Supabase cho mọi role EXECUTE: chỉ giữ lại service_role.
REVOKE EXECUTE ON FUNCTION public.assert_product_sellable(text)                                  FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.record_product_price(text)                                     FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.save_product(jsonb)                                            FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.save_listing(text, public.card_condition, bigint, boolean)     FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.adjust_stock(text, text, text, int, bigint, text)              FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.set_product_active(text, boolean)                              FROM PUBLIC, anon, authenticated;
GRANT  EXECUTE ON FUNCTION public.assert_product_sellable(text)                                  TO service_role;
GRANT  EXECUTE ON FUNCTION public.record_product_price(text)                                     TO service_role;
GRANT  EXECUTE ON FUNCTION public.save_product(jsonb)                                            TO service_role;
GRANT  EXECUTE ON FUNCTION public.save_listing(text, public.card_condition, bigint, boolean)     TO service_role;
GRANT  EXECUTE ON FUNCTION public.adjust_stock(text, text, text, int, bigint, text)              TO service_role;
GRANT  EXECUTE ON FUNCTION public.set_product_active(text, boolean)                              TO service_role;

-- Ảnh sản phẩm: bucket công khai (ai cũng xem được ảnh). Không có policy ghi nên chỉ server tải lên được.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('product-images', 'product-images', TRUE, 4194304, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

COMMIT;

-- API nhận hàm mới ngay, không phải chờ.
NOTIFY pgrst, 'reload schema';
