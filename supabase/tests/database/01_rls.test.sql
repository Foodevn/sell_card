-- Kiểm tra phân quyền (RLS). Chạy: npm run test:db
begin;
select plan(14);

-- Khách vãng lai (anon)
set local role anon;
set local request.jwt.claims to '{"role":"anon"}';

select ok((select count(*) from public.listings) > 0, 'anon đọc được listing đang bán');
select is((select count(*) from public.coupons), 0::bigint, 'anon không thấy mã giảm giá');
select is((select count(*) from public.orders), 0::bigint, 'anon không thấy đơn hàng');
select throws_ok(
  $$ insert into public.games (slug, name) values ('hack', 'Hack') $$,
  '42501', null, 'anon không thêm được game'
);
select throws_ok(
  $$ select public.place_order('22222222-2222-2222-2222-222222222222', null, '{}'::jsonb, 'cod', 0) $$,
  '42501', null, 'anon không gọi được place_order'
);

-- Khách hàng
set local role authenticated;
set local request.jwt.claims to '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}';

select is((select count(*) from public.coupons), 0::bigint, 'khách không thấy mã giảm giá');
select is((select count(*) from public.staff), 0::bigint, 'khách không thấy danh sách nhân viên');
select is((select count(*) from public.addresses), 1::bigint, 'khách thấy địa chỉ của mình');
select throws_ok(
  $$ select public.place_order('22222222-2222-2222-2222-222222222222', null, '{}'::jsonb, 'cod', 0) $$,
  '42501', null, 'khách không gọi thẳng được place_order (phí ship do server tính)'
);
select throws_ok(
  $$ select public.mark_order_paid('CV-X', 'vnpay', 'x', 1) $$,
  '42501', null, 'khách không tự đánh dấu đã thanh toán được'
);
select throws_ok(
  $$ select public.admin_dashboard() $$,
  'P0001', 'FORBIDDEN', 'khách không xem được báo cáo'
);
update public.listings set price = 1;
select is((select count(*) from public.listings where price = 1), 0::bigint, 'khách không sửa được giá');

-- Nhân viên
set local request.jwt.claims to '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}';
select is((select count(*) from public.coupons), 2::bigint, 'admin thấy mã giảm giá');
select lives_ok($$ select public.admin_dashboard() $$, 'admin xem được báo cáo');

select * from finish();
rollback;
