-- =====================================================================
--  XOÁ TOÀN BỘ SCHEMA CỦA SHOP để chạy lại tcg_shop_schema.sql từ đầu
--
--  Dùng khi project Supabase đã chạy bản schema cũ (hoặc muốn làm lại dữ liệu mẫu).
--  Xoá cả bảng của bản cũ (users, products dạng cũ...) lẫn bản v2.
--
--  MẤT HẾT dữ liệu shop: sản phẩm, đơn hàng, lịch sử kho, profile (kể cả role admin).
--  KHÔNG xoá tài khoản trong auth.users: chạy lại schema sẽ tự tạo lại profile (role customer).
-- =====================================================================

BEGIN;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP VIEW    IF EXISTS public.user_overview;

DROP TABLE IF EXISTS
    public.inventory_transactions,
    public.order_events,
    public.order_items,
    public.order_code_counters,
    public.orders,
    public.cart_items,
    public.profiles,
    public.users,
    public.price_history,
    public.listings,
    public.products,
    public.product_types,
    public.cards,
    public.card_sets,
    public.games
CASCADE;

DROP FUNCTION IF EXISTS public.place_order(jsonb);
-- sql/security.sql
DROP FUNCTION IF EXISTS public.place_order_guarded(jsonb, text);
DROP FUNCTION IF EXISTS public.hit_rate_limit(text, int, int);
DROP TABLE    IF EXISTS public.rate_limits;
-- sql/product_admin.sql (save_listing bị xoá cùng enum card_condition bên dưới; bucket ảnh giữ nguyên)
DROP FUNCTION IF EXISTS public.save_product(jsonb);
DROP FUNCTION IF EXISTS public.adjust_stock(text, text, text, int, bigint, text);
DROP FUNCTION IF EXISTS public.set_product_active(text, boolean);
DROP FUNCTION IF EXISTS public.record_product_price(text);
DROP FUNCTION IF EXISTS public.assert_product_sellable(text);
DROP FUNCTION IF EXISTS public.handle_new_user();
DROP FUNCTION IF EXISTS public.is_staff();

-- CASCADE: xoá luôn change_order_status / set_payment_status (tham số dùng các enum này)
DROP TYPE IF EXISTS
    public.card_condition,
    public.card_language,
    public.card_finish,
    public.product_category,
    public.grading_company,
    public.inv_txn_type,
    public.user_role,
    public.order_status,
    public.payment_status,
    public.payment_method,
    public.shipping_method
CASCADE;

COMMIT;
