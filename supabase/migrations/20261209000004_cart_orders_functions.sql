-- =====================================================================
-- 4. Hàm giỏ hàng (giữ hàng 15 phút), đặt hàng, thanh toán, hủy đơn.
--    Mọi thao tác đổi tồn kho đều nằm ở đây, chạy trong một giao dịch.
-- =====================================================================

-- Mã lỗi trả về cho app (bắt bằng message):
--   AUTH_REQUIRED, INVALID_QTY, NOT_FOUND, OUT_OF_STOCK, LIMIT_EXCEEDED,
--   HOLD_EXPIRED, CART_EMPTY, ITEM_UNAVAILABLE, INVALID_ADDRESS,
--   PAYMENT_METHOD_UNAVAILABLE, COUPON_INVALID, COUPON_MIN_TOTAL,
--   FORBIDDEN, INVALID_TRANSITION

-- ---------- Nội bộ ----------

-- Nhả các hold: trả lại số lượng đang giữ, thẻ grade về "available".
create or replace function public._release_holds(p_ids uuid[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_ids is null or cardinality(p_ids) = 0 then
    return;
  end if;

  with gone as (
    delete from public.cart_holds where id = any (p_ids)
    returning listing_id, graded_item_id, qty
  ),
  per_listing as (
    select listing_id, sum(qty)::int as qty from gone where listing_id is not null group by listing_id
  ),
  upd as (
    update public.listings li
       set reserved = greatest(li.reserved - pl.qty, 0)
      from per_listing pl
     where li.id = pl.listing_id
    returning li.id
  )
  update public.graded_items g
     set status = 'available'
   where g.status = 'reserved'
     and g.id in (select graded_item_id from gone where graded_item_id is not null);
end;
$$;

-- Số lượng khách đã mua một listing (theo tài khoản hoặc số điện thoại).
create or replace function public._purchased_qty(p_listing_id uuid, p_user_id uuid, p_phone text)
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(sum(oi.qty), 0)::int
    from public.order_items oi
    join public.orders o on o.id = oi.order_id
   where oi.listing_id = p_listing_id
     and o.status not in ('cancelled', 'refunded')
     and (
       o.user_id = p_user_id
       or (p_phone is not null and p_phone <> ''
           and regexp_replace(o.shipping_address ->> 'phone', '\D', '', 'g') = p_phone)
     )
$$;

-- Tính tiền giảm của mã giảm giá; báo lỗi nếu mã không dùng được.
create or replace function public._coupon_discount(p_code text, p_subtotal bigint)
returns table (coupon_id uuid, discount bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v public.coupons;
begin
  select * into v from public.coupons c where c.code = upper(trim(p_code));
  if not found
     or not v.active
     or (v.starts_at is not null and v.starts_at > now())
     or (v.ends_at is not null and v.ends_at < now())
     or (v.max_uses is not null and v.used_count >= v.max_uses) then
    raise exception 'COUPON_INVALID';
  end if;
  if p_subtotal < v.min_total then
    raise exception 'COUPON_MIN_TOTAL';
  end if;

  coupon_id := v.id;
  if v.type = 'percent' then
    discount := floor(p_subtotal * v.value / 100.0)::bigint;
    if v.max_discount is not null then
      discount := least(discount, v.max_discount);
    end if;
  else
    discount := least(v.value, p_subtotal);
  end if;
  return next;
end;
$$;

-- Hủy đơn và hoàn kho.
create or replace function public._cancel_order(p_order_id uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'NOT_FOUND';
  end if;
  -- Đơn đã trả tiền thì phải hoàn tiền (refunded), không hủy.
  if v_order.status not in ('pending_payment', 'confirmed', 'packing') or v_order.paid_at is not null then
    raise exception 'INVALID_TRANSITION';
  end if;

  update public.listings l
     set stock = l.stock + oi.qty
    from public.order_items oi
   where oi.order_id = p_order_id and oi.listing_id = l.id;

  update public.graded_items g
     set status = 'available'
    from public.order_items oi
   where oi.order_id = p_order_id and oi.graded_item_id = g.id and g.status = 'sold';

  if v_order.coupon_id is not null then
    update public.coupons set used_count = greatest(used_count - 1, 0) where id = v_order.coupon_id;
  end if;

  update public.orders
     set status = 'cancelled', cancelled_at = now(), cancel_reason = p_reason
   where id = p_order_id;
end;
$$;

-- ---------- Giỏ hàng ----------

-- Thêm một listing vào giỏ và giữ hàng 15 phút.
-- Một câu UPDATE có điều kiện nên hai người bấm cùng lúc không thể cùng lấy lá cuối.
create or replace function public.reserve_item(p_listing_id uuid, p_qty int default 1)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_listing public.listings;
  v_held int;
  v_expires timestamptz := now() + interval '15 minutes';
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  if p_qty is null or p_qty <= 0 or p_qty > 99 then
    raise exception 'INVALID_QTY';
  end if;

  perform public._release_holds(array(
    select id from public.cart_holds where user_id = v_uid and expires_at <= now()
  ));

  select * into v_listing from public.listings where id = p_listing_id and status = 'active';
  if not found then
    raise exception 'NOT_FOUND';
  end if;

  select coalesce(sum(qty), 0) into v_held
    from public.cart_holds where user_id = v_uid and listing_id = p_listing_id;

  if v_listing.max_per_customer is not null
     and v_held + p_qty + public._purchased_qty(p_listing_id, v_uid, null) > v_listing.max_per_customer then
    raise exception 'LIMIT_EXCEEDED';
  end if;

  update public.listings
     set reserved = reserved + p_qty
   where id = p_listing_id and status = 'active' and stock - reserved >= p_qty;
  if not found then
    raise exception 'OUT_OF_STOCK';
  end if;

  insert into public.cart_holds (user_id, listing_id, qty, expires_at)
  values (v_uid, p_listing_id, p_qty, v_expires)
  on conflict (user_id, listing_id)
  do update set qty = public.cart_holds.qty + excluded.qty, expires_at = excluded.expires_at;

  -- Cả giỏ dùng chung một đồng hồ.
  update public.cart_holds set expires_at = v_expires where user_id = v_uid;
  return v_expires;
end;
$$;

-- Thêm một thẻ đã grade vào giỏ.
create or replace function public.reserve_graded(p_graded_item_id uuid)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_expires timestamptz := now() + interval '15 minutes';
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  perform public._release_holds(array(
    select id from public.cart_holds where expires_at <= now()
       and (user_id = v_uid or graded_item_id = p_graded_item_id)
  ));

  if exists (select 1 from public.cart_holds where user_id = v_uid and graded_item_id = p_graded_item_id) then
    update public.cart_holds set expires_at = v_expires where user_id = v_uid;
    return v_expires;
  end if;

  update public.graded_items set status = 'reserved'
   where id = p_graded_item_id and status = 'available';
  if not found then
    if not exists (select 1 from public.graded_items where id = p_graded_item_id and status <> 'draft') then
      raise exception 'NOT_FOUND';
    end if;
    raise exception 'OUT_OF_STOCK';
  end if;

  insert into public.cart_holds (user_id, graded_item_id, qty, expires_at)
  values (v_uid, p_graded_item_id, 1, v_expires);

  update public.cart_holds set expires_at = v_expires where user_id = v_uid;
  return v_expires;
end;
$$;

-- Đổi số lượng một dòng trong giỏ (0 = bỏ khỏi giỏ).
create or replace function public.set_hold_qty(p_hold_id uuid, p_qty int)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_hold public.cart_holds;
  v_listing public.listings;
  v_delta int;
  v_expires timestamptz := now() + interval '15 minutes';
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  if p_qty is null or p_qty < 0 or p_qty > 99 then
    raise exception 'INVALID_QTY';
  end if;

  select * into v_hold from public.cart_holds where id = p_hold_id and user_id = v_uid for update;
  if not found then
    raise exception 'NOT_FOUND';
  end if;
  if v_hold.expires_at <= now() then
    perform public._release_holds(array[v_hold.id]);
    raise exception 'HOLD_EXPIRED';
  end if;
  if p_qty = 0 then
    perform public._release_holds(array[v_hold.id]);
    return null;
  end if;
  if v_hold.graded_item_id is not null then
    if p_qty <> 1 then
      raise exception 'INVALID_QTY';
    end if;
  else
    v_delta := p_qty - v_hold.qty;
    if v_delta > 0 then
      select * into v_listing from public.listings where id = v_hold.listing_id;
      if v_listing.max_per_customer is not null
         and p_qty + public._purchased_qty(v_hold.listing_id, v_uid, null) > v_listing.max_per_customer then
        raise exception 'LIMIT_EXCEEDED';
      end if;
      update public.listings
         set reserved = reserved + v_delta
       where id = v_hold.listing_id and status = 'active' and stock - reserved >= v_delta;
      if not found then
        raise exception 'OUT_OF_STOCK';
      end if;
    elsif v_delta < 0 then
      update public.listings set reserved = greatest(reserved + v_delta, 0) where id = v_hold.listing_id;
    end if;
    update public.cart_holds set qty = p_qty where id = v_hold.id;
  end if;

  update public.cart_holds set expires_at = v_expires where user_id = v_uid;
  return v_expires;
end;
$$;

create or replace function public.release_hold(p_hold_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public._release_holds(array(
    select id from public.cart_holds where id = p_hold_id and user_id = auth.uid()
  ));
end;
$$;

-- Cron mỗi phút: nhả hàng hết hạn giữ.
create or replace function public.release_expired_holds()
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ids uuid[] := array(select id from public.cart_holds where expires_at <= now());
begin
  perform public._release_holds(v_ids);
  return coalesce(cardinality(v_ids), 0);
end;
$$;

-- Khách vãng lai đăng nhập: chuyển giỏ hàng và đơn đã đặt sang tài khoản thật.
create or replace function public.transfer_guest_data(p_from uuid, p_to uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  h public.cart_holds;
begin
  if p_from is null or p_to is null or p_from = p_to then
    return;
  end if;

  for h in select * from public.cart_holds where user_id = p_from loop
    if h.listing_id is not null
       and exists (select 1 from public.cart_holds where user_id = p_to and listing_id = h.listing_id) then
      update public.cart_holds set qty = qty + h.qty where user_id = p_to and listing_id = h.listing_id;
      delete from public.cart_holds where id = h.id;
    else
      update public.cart_holds set user_id = p_to where id = h.id;
    end if;
  end loop;

  update public.cart_holds set expires_at = now() + interval '15 minutes' where user_id = p_to;
  update public.orders set user_id = p_to where user_id = p_from;
end;
$$;

-- ---------- Mã giảm giá ----------

create or replace function public.preview_coupon(p_code text, p_subtotal bigint)
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select discount from public._coupon_discount(p_code, p_subtotal)
$$;

-- ---------- Đặt hàng ----------

-- Chỉ server gọi (service_role) sau khi đã xác thực người dùng và tính phí ship.
create or replace function public.place_order(
  p_user_id uuid,
  p_email text,
  p_address jsonb,
  p_payment_method public.payment_method,
  p_shipping_fee bigint,
  p_coupon_code text default null,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id uuid := gen_random_uuid();
  v_code text;
  v_subtotal bigint;
  v_discount bigint := 0;
  v_coupon_id uuid;
  v_status public.order_status;
  v_total bigint;
  v_phone text := regexp_replace(coalesce(p_address ->> 'phone', ''), '\D', '', 'g');
begin
  if p_user_id is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  if p_payment_method not in ('cod', 'vietqr', 'vnpay') then
    raise exception 'PAYMENT_METHOD_UNAVAILABLE';
  end if;
  if length(v_phone) < 9
     or coalesce(trim(p_address ->> 'full_name'), '') = ''
     or coalesce(trim(p_address ->> 'detail'), '') = ''
     or coalesce(trim(p_address ->> 'province_name'), '') = '' then
    raise exception 'INVALID_ADDRESS';
  end if;
  if p_shipping_fee is null or p_shipping_fee < 0 then
    raise exception 'INVALID_ADDRESS';
  end if;

  perform public._release_holds(array(
    select id from public.cart_holds where user_id = p_user_id and expires_at <= now()
  ));

  perform 1 from public.cart_holds where user_id = p_user_id for update;
  if not found then
    raise exception 'CART_EMPTY';
  end if;

  if exists (
    select 1
      from public.cart_holds h
      left join public.listings l on l.id = h.listing_id
      left join public.graded_items g on g.id = h.graded_item_id
     where h.user_id = p_user_id
       and ((h.listing_id is not null and (l.id is null or l.status <> 'active'))
         or (h.graded_item_id is not null and (g.id is null or g.status <> 'reserved')))
  ) then
    raise exception 'ITEM_UNAVAILABLE';
  end if;

  -- Giới hạn mỗi khách: tính cả theo số điện thoại để chặn tạo nhiều tài khoản.
  if exists (
    select 1
      from public.cart_holds h
      join public.listings l on l.id = h.listing_id
     where h.user_id = p_user_id
       and l.max_per_customer is not null
       and h.qty + public._purchased_qty(l.id, p_user_id, v_phone) > l.max_per_customer
  ) then
    raise exception 'LIMIT_EXCEEDED';
  end if;

  select coalesce(sum(h.qty * coalesce(l.price, g.price)), 0)
    into v_subtotal
    from public.cart_holds h
    left join public.listings l on l.id = h.listing_id
    left join public.graded_items g on g.id = h.graded_item_id
   where h.user_id = p_user_id;

  if nullif(trim(coalesce(p_coupon_code, '')), '') is not null then
    select cd.coupon_id, cd.discount into v_coupon_id, v_discount
      from public._coupon_discount(p_coupon_code, v_subtotal) cd;
    update public.coupons set used_count = used_count + 1 where id = v_coupon_id;
  end if;

  v_status := case when p_payment_method = 'cod' then 'confirmed' else 'pending_payment' end;
  v_total := greatest(v_subtotal - v_discount, 0) + p_shipping_fee;
  v_code := 'CV-' || to_char(now() at time zone 'Asia/Ho_Chi_Minh', 'YYMMDD') || '-'
            || lpad(nextval('public.order_code_seq')::text, 5, '0');

  insert into public.orders (
    id, code, user_id, email, status, payment_method, subtotal, shipping_fee, discount, total,
    coupon_id, shipping_address, note, expires_at
  ) values (
    v_order_id, v_code, p_user_id, nullif(trim(p_email), ''), v_status, p_payment_method, v_subtotal,
    p_shipping_fee, v_discount, v_total, v_coupon_id, p_address, nullif(trim(p_note), ''),
    case when v_status = 'pending_payment' then now() + interval '30 minutes' end
  );

  insert into public.order_items (order_id, listing_id, graded_item_id, qty, unit_price, line_total, snapshot)
  select v_order_id, h.listing_id, h.graded_item_id, h.qty,
         coalesce(l.price, g.price), h.qty * coalesce(l.price, g.price),
         jsonb_strip_nulls(jsonb_build_object(
           'kind', case when h.graded_item_id is not null then 'graded'
                        when l.card_id is not null then 'single'
                        else p.kind::text end,
           'name', coalesce(c.name, p.name, gc.name),
           'slug', coalesce(c.slug, p.slug, gc.slug),
           'set_code', coalesce(s.code, gs.code),
           'number', coalesce(c.number, gc.number),
           'condition', l.condition,
           'language', coalesce(l.language, g.language),
           'finish', l.finish,
           'first_edition', l.first_edition,
           'grader', g.grader,
           'grade', g.grade,
           'cert_number', g.cert_number,
           'image_url', coalesce(c.image_url, p.image_url, g.front_image_url, gc.image_url)
         ))
    from public.cart_holds h
    left join public.listings l on l.id = h.listing_id
    left join public.cards c on c.id = l.card_id
    left join public.sets s on s.id = c.set_id
    left join public.products p on p.id = l.product_id
    left join public.graded_items g on g.id = h.graded_item_id
    left join public.cards gc on gc.id = g.card_id
    left join public.sets gs on gs.id = gc.set_id
   where h.user_id = p_user_id;

  update public.listings l
     set stock = l.stock - h.qty, reserved = l.reserved - h.qty
    from public.cart_holds h
   where h.user_id = p_user_id and h.listing_id = l.id;

  update public.graded_items g
     set status = 'sold'
    from public.cart_holds h
   where h.user_id = p_user_id and h.graded_item_id = g.id;

  delete from public.cart_holds where user_id = p_user_id;

  return jsonb_build_object('id', v_order_id, 'code', v_code, 'total', v_total, 'status', v_status);
end;
$$;

-- ---------- Thanh toán ----------

-- Chỉ webhook (service_role) gọi, sau khi đã kiểm tra chữ ký.
-- Idempotent theo provider_txn_id. Trả về: ok, already_processed, already_paid,
-- not_found, amount_mismatch, paid_after_cancel.
create or replace function public.mark_order_paid(
  p_code text,
  p_provider public.payment_method,
  p_txn_id text,
  p_amount bigint,
  p_raw jsonb default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
begin
  if exists (select 1 from public.payments where provider_txn_id = p_txn_id) then
    return 'already_processed';
  end if;

  select * into v_order from public.orders where code = p_code for update;
  if not found then
    return 'not_found';
  end if;

  if p_amount <> v_order.total then
    insert into public.payments (order_id, provider, provider_txn_id, amount, status, raw)
    values (v_order.id, p_provider, p_txn_id, p_amount, 'failed', p_raw);
    return 'amount_mismatch';
  end if;

  insert into public.payments (order_id, provider, provider_txn_id, amount, status, raw)
  values (v_order.id, p_provider, p_txn_id, p_amount, 'succeeded', p_raw);

  if v_order.status = 'cancelled' then
    -- Khách trả tiền sau khi đơn đã hết hạn: nhân viên liên hệ hoàn tiền.
    return 'paid_after_cancel';
  end if;
  if v_order.status <> 'pending_payment' then
    return 'already_paid';
  end if;

  update public.orders set status = 'paid', paid_at = now(), expires_at = null where id = v_order.id;
  return 'ok';
end;
$$;

create or replace function public.record_payment_failure(
  p_code text,
  p_provider public.payment_method,
  p_txn_id text,
  p_amount bigint,
  p_raw jsonb default null
)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.payments (order_id, provider, provider_txn_id, amount, status, raw)
  select o.id, p_provider, p_txn_id, p_amount, 'failed', p_raw
    from public.orders o where o.code = p_code
  on conflict (provider_txn_id) do nothing
$$;

-- Cron mỗi phút: đơn chuyển khoản/VNPay quá 30 phút chưa trả tiền thì hủy, hoàn kho.
create or replace function public.expire_unpaid_orders()
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_count int := 0;
begin
  for v_id in
    select id from public.orders
     where status = 'pending_payment' and expires_at <= now()
     for update skip locked
  loop
    perform public._cancel_order(v_id, 'Hết hạn thanh toán');
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;

-- ---------- Nhân viên xử lý đơn ----------

create or replace function public.confirm_manual_payment(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
begin
  if not public.is_staff() then
    raise exception 'FORBIDDEN';
  end if;
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'NOT_FOUND';
  end if;
  if v_order.status <> 'pending_payment' then
    raise exception 'INVALID_TRANSITION';
  end if;
  insert into public.payments (order_id, provider, provider_txn_id, amount, status, raw)
  values (v_order.id, v_order.payment_method, 'manual:' || v_order.code, v_order.total, 'succeeded',
          jsonb_build_object('confirmed_by', auth.uid()));
  update public.orders set status = 'paid', paid_at = now(), expires_at = null where id = v_order.id;
end;
$$;

create or replace function public.update_order_status(p_order_id uuid, p_status public.order_status, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_ok boolean;
begin
  if not public.is_staff() then
    raise exception 'FORBIDDEN';
  end if;
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'NOT_FOUND';
  end if;

  if p_status = 'cancelled' then
    perform public._cancel_order(p_order_id, coalesce(p_reason, 'Nhân viên hủy'));
    return;
  end if;

  v_ok := case
    when v_order.status in ('confirmed', 'paid') and p_status = 'packing' then true
    when v_order.status = 'packing' and p_status = 'shipping' then true
    when v_order.status = 'shipping' and p_status = 'delivered' then true
    when v_order.status in ('paid', 'packing', 'shipping', 'delivered') and p_status = 'refunded' then true
    else false
  end;
  if not v_ok then
    raise exception 'INVALID_TRANSITION';
  end if;

  if p_status = 'refunded' then
    insert into public.payments (order_id, provider, amount, status, raw)
    values (v_order.id, v_order.payment_method, v_order.total, 'refunded',
            jsonb_build_object('by', auth.uid(), 'reason', p_reason));
  end if;

  update public.orders set status = p_status where id = p_order_id;
end;
$$;

-- Khách tự hủy đơn khi chưa giao.
create or replace function public.cancel_my_order(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.orders
     where id = p_order_id and user_id = auth.uid() and status in ('pending_payment', 'confirmed')
  ) then
    raise exception 'FORBIDDEN';
  end if;
  perform public._cancel_order(p_order_id, 'Khách hủy');
end;
$$;

-- Tra cứu đơn không cần đăng nhập: cần đúng mã đơn và số điện thoại nhận hàng.
create or replace function public.track_order(p_code text, p_phone text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
           'code', o.code,
           'status', o.status,
           'payment_method', o.payment_method,
           'subtotal', o.subtotal,
           'shipping_fee', o.shipping_fee,
           'discount', o.discount,
           'total', o.total,
           'created_at', o.created_at,
           'expires_at', o.expires_at,
           'items', (select coalesce(jsonb_agg(jsonb_build_object('qty', oi.qty, 'unit_price', oi.unit_price,
                                                                   'line_total', oi.line_total, 'snapshot', oi.snapshot)), '[]')
                       from public.order_items oi where oi.order_id = o.id),
           'shipments', (select coalesce(jsonb_agg(jsonb_build_object('carrier', s.carrier, 'tracking_code', s.tracking_code,
                                                                       'status', s.status)), '[]')
                           from public.shipments s where s.order_id = o.id)
         )
    from public.orders o
   where o.code = upper(trim(p_code))
     and regexp_replace(o.shipping_address ->> 'phone', '\D', '', 'g') = regexp_replace(coalesce(p_phone, ''), '\D', '', 'g')
     and length(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g')) >= 9
$$;

-- ---------- Cron ----------
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('release-expired-holds', '* * * * *', 'select public.release_expired_holds()');
    perform cron.schedule('expire-unpaid-orders', '* * * * *', 'select public.expire_unpaid_orders()');
  end if;
end;
$$;
