-- =====================================================================
-- 1. Danh mục: game → set → lá bài, sản phẩm (seal, phụ kiện),
--    listings (đơn vị bán) và thẻ đã grade.
-- =====================================================================

create extension if not exists pg_trgm with schema extensions;
create extension if not exists unaccent with schema extensions;

-- ---------- Kiểu dữ liệu ----------
create type public.product_kind as enum ('sealed', 'accessory');
create type public.card_condition as enum ('NM', 'LP', 'MP', 'HP', 'DMG');
create type public.card_language as enum ('EN', 'JP', 'VN', 'CN');
create type public.card_finish as enum ('normal', 'holo', 'reverse_holo');
create type public.listing_status as enum ('draft', 'active', 'archived');
create type public.grader as enum ('PSA', 'BGS', 'CGC');
create type public.graded_status as enum ('draft', 'available', 'reserved', 'sold');

-- ---------- Hàm tiện ích ----------

-- unaccent() không phải immutable nên không dùng được trong index;
-- bọc lại với từ điển cố định để dùng an toàn.
create or replace function public.f_unaccent(text)
returns text
language sql
immutable parallel safe strict
set search_path = ''
as $$
  select extensions.unaccent('extensions.unaccent'::regdictionary, $1)
$$;

-- Chuẩn hóa chuỗi tìm kiếm: bỏ dấu, chữ thường, đ → d.
create or replace function public.normalize_search(text)
returns text
language sql
immutable parallel safe strict
set search_path = ''
as $$
  select lower(replace(replace(public.f_unaccent($1), 'đ', 'd'), 'Đ', 'D'))
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- Bảng ----------

create table public.games (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  color text not null default '#111111',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.sets (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games (id) on delete restrict,
  code text not null,
  slug text not null check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  release_date date,
  total_cards int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (game_id, slug)
);
create index sets_game_id_idx on public.sets (game_id);

create table public.cards (
  id uuid primary key default gen_random_uuid(),
  set_id uuid not null references public.sets (id) on delete restrict,
  game_id uuid not null references public.games (id) on delete restrict,
  number text not null,
  name text not null,
  rarity text,
  image_url text,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  search_text text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (set_id, number, name)
);
create index cards_set_id_idx on public.cards (set_id);
create index cards_game_id_idx on public.cards (game_id);
create index cards_name_idx on public.cards (name);
create index cards_search_trgm_idx on public.cards using gin (search_text extensions.gin_trgm_ops);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  kind public.product_kind not null,
  game_id uuid references public.games (id) on delete restrict,
  set_id uuid references public.sets (id) on delete set null,
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  description text,
  image_url text,
  search_text text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_kind_idx on public.products (kind);
create index products_search_trgm_idx on public.products using gin (search_text extensions.gin_trgm_ops);

-- Đơn vị bán. Một lá bài có nhiều listing theo tình trạng × ngôn ngữ × finish;
-- một sản phẩm seal/phụ kiện có listing theo ngôn ngữ.
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  card_id uuid references public.cards (id) on delete restrict,
  product_id uuid references public.products (id) on delete restrict,
  condition public.card_condition,
  language public.card_language not null default 'EN',
  finish public.card_finish not null default 'normal',
  first_edition boolean not null default false,
  price bigint not null check (price >= 0),
  compare_at_price bigint check (compare_at_price is null or compare_at_price >= 0),
  stock int not null default 0 check (stock >= 0),
  reserved int not null default 0 check (reserved >= 0),
  max_per_customer int check (max_per_customer is null or max_per_customer > 0),
  status public.listing_status not null default 'active',
  sku text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint listings_reserved_le_stock check (reserved <= stock),
  constraint listings_target check (
    (card_id is not null and product_id is null and condition is not null)
    or (card_id is null and product_id is not null)
  )
);
create unique index listings_card_variant_key
  on public.listings (card_id, condition, language, finish, first_edition)
  where card_id is not null;
create unique index listings_product_variant_key
  on public.listings (product_id, language)
  where product_id is not null;
create index listings_status_idx on public.listings (status);
create index listings_price_idx on public.listings (price);

-- Mỗi thẻ đã grade là một món hàng duy nhất.
create table public.graded_items (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references public.cards (id) on delete restrict,
  grader public.grader not null,
  grade numeric(3, 1) not null check (grade > 0 and grade <= 10),
  cert_number text not null,
  language public.card_language not null default 'EN',
  front_image_url text,
  back_image_url text,
  price bigint not null check (price >= 0),
  status public.graded_status not null default 'available',
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (grader, cert_number)
);
create index graded_items_card_id_idx on public.graded_items (card_id);
create index graded_items_status_idx on public.graded_items (status);

-- ---------- Trigger ----------

create trigger games_updated_at before update on public.games
  for each row execute function public.set_updated_at();
create trigger sets_updated_at before update on public.sets
  for each row execute function public.set_updated_at();
create trigger cards_updated_at before update on public.cards
  for each row execute function public.set_updated_at();
create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();
create trigger listings_updated_at before update on public.listings
  for each row execute function public.set_updated_at();
create trigger graded_items_updated_at before update on public.graded_items
  for each row execute function public.set_updated_at();

-- Lá bài: game_id lấy theo set, search_text = tên + mã set + số thứ tự (bỏ dấu).
create or replace function public.cards_before_write()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_set record;
begin
  select s.game_id, s.code, s.name into v_set from public.sets s where s.id = new.set_id;
  new.game_id := v_set.game_id;
  new.search_text := public.normalize_search(
    concat_ws(' ', new.name, v_set.code, new.number, split_part(new.number, '/', 1), v_set.name, new.rarity)
  );
  return new;
end;
$$;
create trigger cards_before_write before insert or update on public.cards
  for each row execute function public.cards_before_write();

create or replace function public.products_before_write()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.search_text := public.normalize_search(concat_ws(' ', new.name, new.description));
  return new;
end;
$$;
create trigger products_before_write before insert or update on public.products
  for each row execute function public.products_before_write();
