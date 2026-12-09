-- Kiểm tra giữ hàng, đặt hàng, thanh toán, hủy đơn. Chạy: npm run test:db
begin;
select plan(26);

-- Listing thử: tồn kho 2.
insert into public.listings (card_id, condition, language, finish, price, stock)
select c.id, 'DMG', 'CN', 'normal', 100000, 2 from public.cards c where c.slug = 'sv08-076-latios';
create temp table t as
  select l.id as listing_id from public.listings l join public.cards c on c.id = l.card_id
   where c.slug = 'sv08-076-latios' and l.condition = 'DMG' and l.language = 'CN';
create temp table box as select id as listing_id from public.listings where sku = 'SV08-BB-EN';
grant select on t, box to authenticated, service_role;

-- ---------- Giữ hàng ----------
set local role authenticated;
set local request.jwt.claims to '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}';

select lives_ok($$ select public.reserve_item((select listing_id from t), 2) $$, 'giữ 2 lá khi còn 2');
select throws_ok($$ select public.reserve_item((select listing_id from t), 1) $$,
  'P0001', 'OUT_OF_STOCK', 'không giữ thêm được khi đã hết');
select is((select reserved from public.listings where id = (select listing_id from t)), 2, 'reserved = 2');
select lives_ok(
  $$ select public.set_hold_qty((select id from public.cart_holds where listing_id = (select listing_id from t)), 1) $$,
  'giảm số lượng trong giỏ');
select is((select reserved from public.listings where id = (select listing_id from t)), 1, 'reserved về 1');
select throws_ok($$ select public.reserve_item((select listing_id from box), 3) $$,
  'P0001', 'LIMIT_EXCEEDED', 'không giữ quá giới hạn mỗi khách (booster box tối đa 2)');

-- Người thứ hai.
set local request.jwt.claims to '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}';
select lives_ok($$ select public.reserve_item((select listing_id from t), 1) $$, 'người thứ hai giữ lá còn lại');
select throws_ok($$ select public.reserve_item((select listing_id from t), 1) $$,
  'P0001', 'OUT_OF_STOCK', 'người thứ hai không giữ được lá thứ ba');
select is((select count(*) from public.cart_holds), 1::bigint, 'mỗi người chỉ thấy giỏ của mình');

-- Hold hết hạn được cron nhả.
reset role;
update public.cart_holds set expires_at = now() - interval '1 minute'
 where user_id = '11111111-1111-1111-1111-111111111111';
select is(public.release_expired_holds(), 1, 'cron nhả 1 hold hết hạn');
select is((select reserved from public.listings where id = (select listing_id from t)), 1, 'reserved về 1 sau khi nhả');

-- ---------- Mã giảm giá ----------
select throws_ok($$ select public.preview_coupon('WELCOME10', 200000) $$, 'P0001', 'COUPON_MIN_TOTAL', 'chưa đủ giá trị tối thiểu');
select is(public.preview_coupon('welcome10', 2000000), 100000::bigint, 'giảm 10% nhưng tối đa 100k');
select throws_ok($$ select public.preview_coupon('KHONGCO', 2000000) $$, 'P0001', 'COUPON_INVALID', 'mã không tồn tại');

-- ---------- Đặt hàng (server gọi bằng service_role) ----------
set local role service_role;
create temp table o as
  select public.place_order(
    '22222222-2222-2222-2222-222222222222', 'customer@cardvault.test',
    '{"full_name":"Khách","phone":"0900 000 002","province_name":"Hồ Chí Minh","district_name":"Quận 1","ward_name":"Bến Nghé","detail":"12 Lê Lợi"}',
    'vnpay', 30000
  ) as r;
select is((select r ->> 'status' from o), 'pending_payment', 'đơn VNPay chờ thanh toán');
select is((select (r ->> 'total')::bigint from o), 130000::bigint, 'tổng = hàng + ship');
select is((select stock from public.listings where id = (select listing_id from t)), 1, 'trừ kho sau khi đặt');
select is((select reserved from public.listings where id = (select listing_id from t)), 0, 'reserved về 0 sau khi đặt');
select is((select count(*) from public.cart_holds where user_id = '22222222-2222-2222-2222-222222222222'), 0::bigint,
  'giỏ trống sau khi đặt');
select is(public.track_order((select r ->> 'code' from o), '0900000002') ->> 'status', 'pending_payment',
  'tra cứu đơn bằng mã + số điện thoại');
select is(public.track_order((select r ->> 'code' from o), '0911111111'), null, 'sai số điện thoại thì không thấy đơn');

-- ---------- Thanh toán ----------
select is(public.mark_order_paid((select r ->> 'code' from o), 'vnpay', 'TXN-1', 1), 'amount_mismatch',
  'IPN sai số tiền bị từ chối');
select is(public.mark_order_paid((select r ->> 'code' from o), 'vnpay', 'TXN-2', 130000), 'ok', 'IPN đúng: đã thanh toán');
select is(public.mark_order_paid((select r ->> 'code' from o), 'vnpay', 'TXN-2', 130000), 'already_processed',
  'IPN gửi lại không xử lý hai lần');
select throws_ok($$ select public._cancel_order((select (r ->> 'id')::uuid from o), 'test') $$,
  'P0001', 'INVALID_TRANSITION', 'đơn đã trả tiền không hủy được, phải hoàn tiền');

-- ---------- Hủy đơn COD thì hoàn kho ----------
set local role authenticated;
set local request.jwt.claims to '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}';
select public.reserve_item((select listing_id from t), 1);
set local role service_role;
create temp table o2 as
  select public.place_order(
    '11111111-1111-1111-1111-111111111111', null,
    '{"full_name":"Admin","phone":"0900000003","province_name":"Hà Nội","district_name":"Ba Đình","ward_name":"Điện Biên","detail":"1 Hùng Vương"}',
    'cod', 0
  ) as r;
select public._cancel_order((select (r ->> 'id')::uuid from o2), 'test');
select is((select stock from public.listings where id = (select listing_id from t)), 1, 'hủy đơn COD: hoàn kho');

select * from finish();
rollback;
