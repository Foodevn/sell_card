-- =====================================================================
--  CHỐNG ĐẶT ĐƠN ẢO & KHÓA TÀI KHOẢN CÓ HIỆU LỰC NGAY
--
--  Chạy trong Supabase Dashboard > SQL Editor SAU tcg_shop_schema.sql.
--  Không xóa hay sửa dữ liệu có sẵn, chạy lại nhiều lần được: database đang dùng chỉ cần chạy thêm file này.
--  Chưa chạy thì web vẫn đặt đơn, tra cứu bình thường nhưng KHÔNG có giới hạn số lần.
-- =====================================================================

BEGIN;

-- ---------------------------------------------------------------------
-- 1. Nhân viên bị khóa mất quyền ngay
-- ---------------------------------------------------------------------
-- Khóa = auth.users.banned_until. Supabase Auth chỉ chặn đăng nhập / làm mới phiên; access token đang có vẫn hợp lệ
-- tới khi hết hạn (mặc định 1 giờ), nên RLS phải tự kiểm tra thêm. Phía web: lib/auth/session.ts.
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profiles p
        JOIN auth.users u ON u.id = p.id
        WHERE p.id = (SELECT auth.uid())
          AND p.role IN ('staff', 'admin')
          AND (u.banned_until IS NULL OR u.banned_until <= now())
    );
$$;

-- ---------------------------------------------------------------------
-- 2. Giới hạn số lần
-- ---------------------------------------------------------------------
-- Mỗi dòng: một việc của một người dùng mạng (key, vd. "order:<mã băm của IP>") trong một khoảng thời gian.
CREATE TABLE IF NOT EXISTS public.rate_limits (
    key           TEXT        NOT NULL,
    window_start  TIMESTAMPTZ NOT NULL,
    hits          INT         NOT NULL,
    PRIMARY KEY (key, window_start)
);
CREATE INDEX IF NOT EXISTS idx_rate_limits_window ON public.rate_limits (window_start);
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;  -- không có policy: chỉ server dùng
REVOKE ALL ON public.rate_limits FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.rate_limits TO service_role;

-- Ghi thêm 1 lần, trả về FALSE nếu đã quá p_limit lần trong khoảng p_window_seconds hiện tại.
CREATE OR REPLACE FUNCTION public.hit_rate_limit(p_key text, p_limit int, p_window_seconds int)
RETURNS boolean
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
    v_start timestamptz := to_timestamp(floor(extract(epoch FROM now()) / p_window_seconds) * p_window_seconds);
    v_hits  int;
BEGIN
    -- Thỉnh thoảng dọn dòng cũ (khoảng dài nhất đang dùng là 1 ngày).
    IF random() < 0.01 THEN
        DELETE FROM public.rate_limits WHERE window_start < now() - interval '2 days';
    END IF;

    INSERT INTO public.rate_limits AS r (key, window_start, hits)
    VALUES (p_key || ':' || p_window_seconds, v_start, 1)
    ON CONFLICT (key, window_start) DO UPDATE SET hits = r.hits + 1
    RETURNING hits INTO v_hits;
    RETURN v_hits <= p_limit;
END;
$$;

-- place_order kèm giới hạn. p_client: mã băm IP người đặt, NULL thì bỏ qua giới hạn theo IP (nhân viên đặt hộ khách).
-- Tất cả trong một giao dịch: đơn bị từ chối (hết hàng, giá đổi...) thì lượt đếm cũng hoàn lại, khách không bị trừ oan.
--   RATE_LIMITED       : quá 5 đơn / 10 phút hoặc 20 đơn / ngày từ một IP
--   TOO_MANY_PENDING   : số điện thoại đang có 3 đơn chờ xác nhận (đơn chờ giữ hàng nên không cho giữ vô hạn)
CREATE OR REPLACE FUNCTION public.place_order_guarded(p_order jsonb, p_client text)
RETURNS text
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
    v_phone text := p_order->'recipient'->>'phone';
BEGIN
    IF p_client IS NOT NULL
       AND NOT (public.hit_rate_limit('order:' || p_client, 5, 600)
                AND public.hit_rate_limit('order:' || p_client, 20, 86400)) THEN
        RAISE EXCEPTION 'RATE_LIMITED';
    END IF;

    -- Hai đơn cùng số điện thoại gửi cùng lúc phải đếm lần lượt.
    PERFORM pg_advisory_xact_lock(hashtextextended('order-phone:' || v_phone, 0));
    IF (SELECT count(*) FROM public.orders WHERE ship_phone = v_phone AND status = 'pending') >= 3 THEN
        RAISE EXCEPTION 'TOO_MANY_PENDING';
    END IF;

    RETURN public.place_order(p_order);
END;
$$;

CREATE INDEX IF NOT EXISTS idx_orders_pending_phone ON public.orders (ship_phone) WHERE status = 'pending';

REVOKE EXECUTE ON FUNCTION public.hit_rate_limit(text, int, int)       FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.place_order_guarded(jsonb, text)     FROM PUBLIC, anon, authenticated;
GRANT  EXECUTE ON FUNCTION public.hit_rate_limit(text, int, int)       TO service_role;
GRANT  EXECUTE ON FUNCTION public.place_order_guarded(jsonb, text)     TO service_role;

COMMIT;

-- API nhận hàm mới ngay, không phải chờ.
NOTIFY pgrst, 'reload schema';
