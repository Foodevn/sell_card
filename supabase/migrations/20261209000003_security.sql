-- =====================================================================
-- 3. Phân quyền: RLS cho mọi bảng, nhật ký thao tác, kho ảnh.
-- =====================================================================

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.staff where user_id = (select auth.uid()))
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.staff where user_id = (select auth.uid()) and role = 'admin'
  )
$$;

-- ---------- Bật RLS cho mọi bảng ----------
alter table public.games enable row level security;
alter table public.sets enable row level security;
alter table public.cards enable row level security;
alter table public.products enable row level security;
alter table public.listings enable row level security;
alter table public.graded_items enable row level security;
alter table public.profiles enable row level security;
alter table public.addresses enable row level security;
alter table public.staff enable row level security;
alter table public.coupons enable row level security;
alter table public.cart_holds enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.shipments enable row level security;
alter table public.audit_logs enable row level security;

-- ---------- Danh mục: ai cũng đọc, nhân viên ghi ----------
create policy "catalog read" on public.games for select using (true);
create policy "catalog staff write" on public.games for all
  using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "catalog read" on public.sets for select using (true);
create policy "catalog staff write" on public.sets for all
  using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "catalog read" on public.cards for select using (true);
create policy "catalog staff write" on public.cards for all
  using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "catalog read" on public.products for select using (true);
create policy "catalog staff write" on public.products for all
  using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "listings read active" on public.listings for select
  using (status = 'active' or (select public.is_staff()));
create policy "listings staff write" on public.listings for all
  using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "graded read published" on public.graded_items for select
  using (status <> 'draft' or (select public.is_staff()));
create policy "graded staff write" on public.graded_items for all
  using ((select public.is_staff())) with check ((select public.is_staff()));

-- ---------- Dữ liệu của chính khách hàng ----------
create policy "profiles own read" on public.profiles for select
  using (id = (select auth.uid()) or (select public.is_staff()));
create policy "profiles own update" on public.profiles for update
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "addresses own" on public.addresses for all
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "addresses staff read" on public.addresses for select
  using ((select public.is_staff()));

-- Giỏ hàng chỉ đọc được; thêm/sửa/xóa qua hàm reserve_item, set_hold_qty, release_hold.
create policy "holds own read" on public.cart_holds for select
  using (user_id = (select auth.uid()));

-- Đơn hàng chỉ tạo qua place_order (server). Khách đọc đơn của mình, nhân viên đọc tất cả.
create policy "orders own read" on public.orders for select
  using (user_id = (select auth.uid()) or (select public.is_staff()));
create policy "orders staff update" on public.orders for update
  using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "order items read" on public.order_items for select
  using (exists (
    select 1 from public.orders o
    where o.id = order_id and (o.user_id = (select auth.uid()) or (select public.is_staff()))
  ));

-- Thanh toán chỉ server (service_role) ghi.
create policy "payments read" on public.payments for select
  using (exists (
    select 1 from public.orders o
    where o.id = order_id and (o.user_id = (select auth.uid()) or (select public.is_staff()))
  ));

create policy "shipments read" on public.shipments for select
  using (exists (
    select 1 from public.orders o
    where o.id = order_id and (o.user_id = (select auth.uid()) or (select public.is_staff()))
  ));
create policy "shipments staff write" on public.shipments for all
  using ((select public.is_staff())) with check ((select public.is_staff()));

-- ---------- Chỉ nhân viên ----------
create policy "staff self read" on public.staff for select
  using (user_id = (select auth.uid()) or (select public.is_staff()));
create policy "staff admin write" on public.staff for all
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "coupons staff read" on public.coupons for select
  using ((select public.is_staff()));
create policy "coupons admin write" on public.coupons for all
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "audit staff read" on public.audit_logs for select
  using ((select public.is_staff()));

-- Khách vãng lai (anon) không có quyền ghi bảng nào.
revoke insert, update, delete on all tables in schema public from anon;

-- ---------- Nhật ký thao tác ----------
-- Ghi mọi thay đổi do nhân viên thực hiện trên các bảng quản trị.
-- Bỏ qua thay đổi chỉ ở cột reserved/updated_at (giữ hàng trong giỏ).
create or replace function public.audit_staff_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb := case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end;
  v_new jsonb := case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end;
  v_diff jsonb;
begin
  if not public.is_staff() then
    return coalesce(new, old);
  end if;

  if tg_op = 'UPDATE' then
    select coalesce(jsonb_object_agg(k, jsonb_build_object('from', v_old -> k, 'to', v_new -> k)), '{}'::jsonb)
      into v_diff
      from jsonb_object_keys(v_new) as k
     where k not in ('updated_at', 'search_text', 'reserved')
       and (v_old -> k) is distinct from (v_new -> k);
    if v_diff = '{}'::jsonb then
      return new;
    end if;
  else
    v_diff := coalesce(v_new, v_old);
  end if;

  insert into public.audit_logs (actor_id, action, entity, entity_id, diff)
  values (auth.uid(), lower(tg_op), tg_table_name, coalesce(v_new ->> 'id', v_old ->> 'id', v_new ->> 'user_id', v_old ->> 'user_id'), v_diff);

  return coalesce(new, old);
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array['games', 'sets', 'cards', 'products', 'listings', 'graded_items', 'coupons', 'staff', 'orders', 'shipments']
  loop
    execute format(
      'create trigger %I after insert or update or delete on public.%I for each row execute function public.audit_staff_change()',
      t || '_audit', t
    );
  end loop;
end;
$$;

-- ---------- Kho ảnh ----------
insert into storage.buckets (id, name, public)
values ('catalog', 'catalog', true)
on conflict (id) do nothing;

create policy "catalog images public read" on storage.objects for select
  using (bucket_id = 'catalog');
create policy "catalog images staff insert" on storage.objects for insert
  with check (bucket_id = 'catalog' and (select public.is_staff()));
create policy "catalog images staff update" on storage.objects for update
  using (bucket_id = 'catalog' and (select public.is_staff()));
create policy "catalog images staff delete" on storage.objects for delete
  using (bucket_id = 'catalog' and (select public.is_staff()));
