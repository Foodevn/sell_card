-- =====================================================================
-- 2. Khách hàng, nhân viên, giỏ hàng (giữ hàng), mã giảm giá, đơn hàng,
--    thanh toán, vận đơn, nhật ký thao tác.
-- =====================================================================

create type public.staff_role as enum ('admin', 'staff');
create type public.coupon_type as enum ('percent', 'fixed');
create type public.order_status as enum (
  'pending_payment', 'confirmed', 'paid', 'packing', 'shipping', 'delivered', 'cancelled', 'refunded'
);
create type public.payment_method as enum ('cod', 'vietqr', 'vnpay', 'momo', 'zalopay');
create type public.payment_status as enum ('pending', 'succeeded', 'failed', 'refunded');

-- ---------- Người dùng ----------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Tạo profile khi có tài khoản mới (kể cả tài khoản ẩn danh).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.phone)
  on conflict (id) do nothing;
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  full_name text not null,
  phone text not null,
  -- Từ 1/7/2025 bỏ cấp quận/huyện: địa chỉ mới là tỉnh → phường/xã.
  -- district_* giữ lại cho đơn vị vận chuyển còn dùng mã quận (GHN).
  province_id int,
  province_name text not null,
  district_id int,
  district_name text,
  ward_code text,
  ward_name text not null,
  detail text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index addresses_user_id_idx on public.addresses (user_id);
create unique index addresses_one_default on public.addresses (user_id) where is_default;
create trigger addresses_updated_at before update on public.addresses
  for each row execute function public.set_updated_at();

-- Tách khỏi profiles để người dùng không tự sửa quyền của mình.
create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role public.staff_role not null default 'staff',
  created_at timestamptz not null default now()
);

-- ---------- Mã giảm giá ----------

create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = upper(code)),
  type public.coupon_type not null,
  value bigint not null check (value > 0),
  min_total bigint not null default 0,
  max_discount bigint,
  max_uses int,
  used_count int not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (type <> 'percent' or value <= 100)
);
create trigger coupons_updated_at before update on public.coupons
  for each row execute function public.set_updated_at();

-- ---------- Giỏ hàng = hàng đang được giữ ----------

create table public.cart_holds (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  listing_id uuid references public.listings (id) on delete cascade,
  graded_item_id uuid references public.graded_items (id) on delete cascade,
  qty int not null check (qty > 0),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  check ((listing_id is null) <> (graded_item_id is null)),
  check (graded_item_id is null or qty = 1),
  unique (user_id, listing_id),
  unique (user_id, graded_item_id)
);
create index cart_holds_expires_at_idx on public.cart_holds (expires_at);

-- ---------- Đơn hàng ----------

create sequence public.order_code_seq;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  user_id uuid references auth.users (id) on delete set null,
  email text,
  status public.order_status not null,
  payment_method public.payment_method not null,
  subtotal bigint not null check (subtotal >= 0),
  shipping_fee bigint not null default 0 check (shipping_fee >= 0),
  discount bigint not null default 0 check (discount >= 0),
  total bigint not null check (total >= 0),
  coupon_id uuid references public.coupons (id) on delete set null,
  -- Địa chỉ chụp lại lúc đặt, không đổi khi khách sửa sổ địa chỉ.
  shipping_address jsonb not null,
  note text,
  expires_at timestamptz,
  paid_at timestamptz,
  cancelled_at timestamptz,
  cancel_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_user_id_idx on public.orders (user_id);
create index orders_status_idx on public.orders (status);
create index orders_created_at_idx on public.orders (created_at desc);
create trigger orders_updated_at before update on public.orders
  for each row execute function public.set_updated_at();

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  listing_id uuid references public.listings (id) on delete set null,
  graded_item_id uuid references public.graded_items (id) on delete set null,
  qty int not null check (qty > 0),
  unit_price bigint not null check (unit_price >= 0),
  line_total bigint not null check (line_total >= 0),
  -- Thông tin lúc mua (tên, set, tình trạng…) để admin sửa sản phẩm không làm đổi đơn cũ.
  snapshot jsonb not null
);
create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_listing_id_idx on public.order_items (listing_id);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  provider public.payment_method not null,
  provider_txn_id text unique,
  amount bigint not null,
  status public.payment_status not null,
  raw jsonb,
  created_at timestamptz not null default now()
);
create index payments_order_id_idx on public.payments (order_id);

create table public.shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  carrier text not null default 'ghn',
  tracking_code text,
  status text not null default 'created',
  fee bigint,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index shipments_order_id_idx on public.shipments (order_id);
create trigger shipments_updated_at before update on public.shipments
  for each row execute function public.set_updated_at();

-- ---------- Nhật ký thao tác của nhân viên ----------

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users (id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  diff jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_created_at_idx on public.audit_logs (created_at desc);
create index audit_logs_entity_idx on public.audit_logs (entity, entity_id);
