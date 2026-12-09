-- Hàm của trang quản trị: chỉ nhân viên dùng được, email người dùng không lộ ra cho khách.
begin;
select plan(9);

-- Khách hàng
set local role authenticated;
set local request.jwt.claims to '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}';

select throws_ok($$ select * from public.staff_directory() $$, 'P0001', 'FORBIDDEN', 'khách không xem được danh bạ nhân viên');
select throws_ok($$ select * from public.audit_log_page() $$, 'P0001', 'FORBIDDEN', 'khách không xem được nhật ký');
select throws_ok($$ select public.admin_dashboard() $$, 'P0001', 'FORBIDDEN', 'khách không xem được doanh thu');
select throws_ok(
  $$ select public.find_user_by_email('admin@cardvault.test') $$,
  '42501', null, 'khách không tra được tài khoản theo email'
);
select throws_ok(
  $$ select public.import_card_listings('[]'::jsonb) $$,
  'P0001', 'FORBIDDEN', 'khách không nhập được hàng'
);
select is(public.card_slug('SV08', '238/191', 'Pikachu ex'), 'sv08-238-pikachu-ex', 'card_slug dùng được để tạo slug');

-- Nhân viên (admin trong seed)
set local request.jwt.claims to '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}';

select is(
  (select email from public.staff_directory() where role = 'admin' limit 1),
  'admin@cardvault.test',
  'admin xem được danh bạ nhân viên kèm email'
);

update public.listings set price = price + 1000
 where id = (select id from public.listings order by id limit 1);
select is(
  (select actor_email from public.audit_log_page('listings', 1, 0)),
  'admin@cardvault.test',
  'sửa tồn kho được ghi nhật ký kèm email người sửa'
);

-- Server (service_role)
reset role;
set local role service_role;
select is(public.find_user_by_email('  ADMIN@cardvault.test '), '11111111-1111-1111-1111-111111111111'::uuid, 'server tìm user theo email không phân biệt hoa thường');

select * from finish();
rollback;
