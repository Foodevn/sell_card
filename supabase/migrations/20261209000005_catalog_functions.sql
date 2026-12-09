-- =====================================================================
-- 5. Hàm đọc danh mục (lọc, tìm kiếm tiếng Việt, gợi ý), trang chi tiết,
--    báo cáo và nhập hàng loạt cho admin, phân quyền gọi hàm.
-- =====================================================================

create or replace function public.slugify(text)
returns text
language sql
immutable parallel safe strict
set search_path = ''
as $$
  select trim(both '-' from regexp_replace(public.normalize_search($1), '[^a-z0-9]+', '-', 'g'))
$$;

-- Slug lá bài: mã set + số thứ tự + tên. Số đã có mã set (OP09-119, LOB-001) thì không lặp lại.
create or replace function public.card_slug(p_set_code text, p_number text, p_name text)
returns text
language sql
immutable parallel safe
set search_path = ''
as $$
  select public.slugify(
    case when upper(p_number) like upper(p_set_code) || '-%' then p_number
         else p_set_code || '-' || split_part(p_number, '/', 1) end
    || '-' || p_name)
$$;

-- Mảng jsonb rỗng hoặc null = không lọc.
create or replace function public._jarr(p jsonb)
returns text[]
language sql
immutable parallel safe
set search_path = ''
as $$
  select case when p is null or jsonb_typeof(p) <> 'array' or jsonb_array_length(p) = 0 then null
              else array(select jsonb_array_elements_text(p)) end
$$;

-- ---------- Danh sách thẻ lẻ ----------
-- p: { game, set, q, rarities[], languages[], conditions[], finishes[],
--      min_price, max_price, in_stock, sort (relevance|newest|price_asc|price_desc|name), limit, offset }
create or replace function public.browse_cards(p jsonb)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  v_q text := public.normalize_search(nullif(trim(p ->> 'q'), ''));
  v_limit int := least(greatest(coalesce((p ->> 'limit')::int, 24), 1), 60);
  v_offset int := greatest(coalesce((p ->> 'offset')::int, 0), 0);
  v_sort text := coalesce(nullif(p ->> 'sort', ''), case when v_q is null then 'newest' else 'relevance' end);
  v_rarities text[] := public._jarr(p -> 'rarities');
  v_languages text[] := public._jarr(p -> 'languages');
  v_conditions text[] := public._jarr(p -> 'conditions');
  v_finishes text[] := public._jarr(p -> 'finishes');
  v_min bigint := nullif(p ->> 'min_price', '')::bigint;
  v_max bigint := nullif(p ->> 'max_price', '')::bigint;
  v_in_stock boolean := coalesce((p ->> 'in_stock')::boolean, false);
  v_result jsonb;
begin
  with ml as (
    select l.*, greatest(l.stock - l.reserved, 0) as available
      from public.listings l
     where l.card_id is not null
       and l.status = 'active'
       and (v_languages is null or l.language::text = any (v_languages))
       and (v_conditions is null or l.condition::text = any (v_conditions))
       and (v_finishes is null or l.finish::text = any (v_finishes))
       and (v_min is null or l.price >= v_min)
       and (v_max is null or l.price <= v_max)
       and (not v_in_stock or l.stock - l.reserved > 0)
  ),
  best as (
    -- Phiên bản đại diện cho mỗi lá: ưu tiên còn hàng, rẻ nhất.
    select distinct on (ml.card_id) ml.card_id, ml.price, ml.condition, ml.language, ml.finish
      from ml
     order by ml.card_id, (ml.available > 0) desc, ml.price asc
  ),
  agg as (
    select ml.card_id, sum(ml.available)::int as available, count(*)::int as variants
      from ml group by ml.card_id
  ),
  base as (
    select c.id, c.slug, c.name, c.number, c.rarity, c.image_url, c.created_at,
           s.code as set_code, s.name as set_name, s.slug as set_slug,
           g.slug as game_slug, g.name as game_name, g.color as game_color,
           b.price, b.condition, b.language, b.finish, a.available, a.variants,
           case when v_q is null then 0
                else extensions.word_similarity(v_q, c.search_text) end as score
      from agg a
      join best b on b.card_id = a.card_id
      join public.cards c on c.id = a.card_id
      join public.sets s on s.id = c.set_id
      join public.games g on g.id = c.game_id
     where (p ->> 'game' is null or g.slug = p ->> 'game')
       and (p ->> 'set' is null or s.slug = p ->> 'set')
       and (v_rarities is null or c.rarity = any (v_rarities))
       and (v_q is null
            or c.search_text like '%' || v_q || '%'
            or v_q operator(extensions.<%) c.search_text)
  )
  select jsonb_build_object(
           'total', (select count(*) from base),
           'items', coalesce((
             select jsonb_agg(to_jsonb(x) - 'score' - 'created_at')
               from (
                 select * from base
                  order by
                    case when v_sort = 'price_asc' then price end asc nulls last,
                    case when v_sort = 'price_desc' then price end desc nulls last,
                    case when v_sort = 'name' then name end asc,
                    case when v_sort = 'relevance' then score end desc,
                    (available > 0) desc,
                    created_at desc,
                    name asc
                  limit v_limit offset v_offset
               ) x
           ), '[]'::jsonb)
         )
    into v_result;
  return v_result;
end;
$$;

-- Giá trị cho bộ lọc trong phạm vi game/set: độ hiếm, set, giá cao nhất.
create or replace function public.catalog_facets(p_game text default null, p_set text default null)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with scope as (
    select c.rarity, s.code, s.slug, s.name, s.release_date, l.price
      from public.listings l
      join public.cards c on c.id = l.card_id
      join public.sets s on s.id = c.set_id
      join public.games g on g.id = c.game_id
     where l.status = 'active'
       and (p_game is null or g.slug = p_game)
       and (p_set is null or s.slug = p_set)
  )
  select jsonb_build_object(
    'rarities', coalesce((select jsonb_agg(r order by r) from (select distinct rarity as r from scope where rarity is not null) t), '[]'),
    'sets', coalesce((select jsonb_agg(jsonb_build_object('slug', slug, 'code', code, 'name', name) order by release_date desc nulls last)
                        from (select distinct slug, code, name, release_date from scope) t), '[]'),
    'max_price', (select max(price) from scope)
  )
$$;

-- ---------- Hàng nguyên seal, phụ kiện ----------
-- p: { kind, game, q, languages[], min_price, max_price, in_stock, sort, limit, offset }
create or replace function public.browse_products(p jsonb)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  v_q text := public.normalize_search(nullif(trim(p ->> 'q'), ''));
  v_limit int := least(greatest(coalesce((p ->> 'limit')::int, 24), 1), 60);
  v_offset int := greatest(coalesce((p ->> 'offset')::int, 0), 0);
  v_sort text := coalesce(nullif(p ->> 'sort', ''), case when v_q is null then 'newest' else 'relevance' end);
  v_languages text[] := public._jarr(p -> 'languages');
  v_min bigint := nullif(p ->> 'min_price', '')::bigint;
  v_max bigint := nullif(p ->> 'max_price', '')::bigint;
  v_in_stock boolean := coalesce((p ->> 'in_stock')::boolean, false);
  v_result jsonb;
begin
  with ml as (
    select l.*, greatest(l.stock - l.reserved, 0) as available
      from public.listings l
     where l.product_id is not null
       and l.status = 'active'
       and (v_languages is null or l.language::text = any (v_languages))
       and (v_min is null or l.price >= v_min)
       and (v_max is null or l.price <= v_max)
       and (not v_in_stock or l.stock - l.reserved > 0)
  ),
  agg as (
    select ml.product_id,
           coalesce(min(ml.price) filter (where ml.available > 0), min(ml.price)) as price,
           sum(ml.available)::int as available
      from ml group by ml.product_id
  ),
  base as (
    select pr.id, pr.slug, pr.name, pr.kind, pr.image_url, pr.created_at,
           g.slug as game_slug, g.name as game_name, g.color as game_color, s.code as set_code,
           a.price, a.available,
           case when v_q is null then 0 else extensions.word_similarity(v_q, pr.search_text) end as score
      from agg a
      join public.products pr on pr.id = a.product_id
      left join public.games g on g.id = pr.game_id
      left join public.sets s on s.id = pr.set_id
     where (p ->> 'kind' is null or pr.kind::text = p ->> 'kind')
       and (p ->> 'game' is null or g.slug = p ->> 'game')
       and (v_q is null
            or pr.search_text like '%' || v_q || '%'
            or v_q operator(extensions.<%) pr.search_text)
  )
  select jsonb_build_object(
           'total', (select count(*) from base),
           'items', coalesce((
             select jsonb_agg(to_jsonb(x) - 'score' - 'created_at')
               from (
                 select * from base
                  order by
                    case when v_sort = 'price_asc' then price end asc nulls last,
                    case when v_sort = 'price_desc' then price end desc nulls last,
                    case when v_sort = 'name' then name end asc,
                    case when v_sort = 'relevance' then score end desc,
                    (available > 0) desc, created_at desc, name asc
                  limit v_limit offset v_offset
               ) x
           ), '[]'::jsonb)
         )
    into v_result;
  return v_result;
end;
$$;

-- ---------- Thẻ đã grade ----------
-- p: { game, graders[], min_grade, q, sort, limit, offset }
create or replace function public.browse_graded(p jsonb)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  v_q text := public.normalize_search(nullif(trim(p ->> 'q'), ''));
  v_limit int := least(greatest(coalesce((p ->> 'limit')::int, 24), 1), 60);
  v_offset int := greatest(coalesce((p ->> 'offset')::int, 0), 0);
  v_sort text := coalesce(nullif(p ->> 'sort', ''), 'newest');
  v_graders text[] := public._jarr(p -> 'graders');
  v_min_grade numeric := nullif(p ->> 'min_grade', '')::numeric;
  v_result jsonb;
begin
  with base as (
    select gi.id, gi.grader, gi.grade, gi.cert_number, gi.price, gi.status, gi.language,
           gi.front_image_url, gi.created_at,
           c.name, c.number, c.slug as card_slug, c.image_url, c.rarity,
           s.code as set_code, s.name as set_name,
           g.slug as game_slug, g.name as game_name, g.color as game_color
      from public.graded_items gi
      join public.cards c on c.id = gi.card_id
      join public.sets s on s.id = c.set_id
      join public.games g on g.id = c.game_id
     where gi.status in ('available', 'reserved')
       and (p ->> 'game' is null or g.slug = p ->> 'game')
       and (v_graders is null or gi.grader::text = any (v_graders))
       and (v_min_grade is null or gi.grade >= v_min_grade)
       and (v_q is null or c.search_text like '%' || v_q || '%' or v_q operator(extensions.<%) c.search_text)
  )
  select jsonb_build_object(
           'total', (select count(*) from base),
           'items', coalesce((
             select jsonb_agg(to_jsonb(x) - 'created_at')
               from (
                 select * from base
                  order by
                    case when v_sort = 'price_asc' then price end asc,
                    case when v_sort = 'price_desc' then price end desc,
                    case when v_sort = 'grade_desc' then grade end desc,
                    (status = 'available') desc, created_at desc
                  limit v_limit offset v_offset
               ) x
           ), '[]'::jsonb)
         )
    into v_result;
  return v_result;
end;
$$;

-- ---------- Gợi ý khi gõ ----------
create or replace function public.search_suggest(p_q text)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with q as (select public.normalize_search(nullif(trim(p_q), '')) as v),
  cards as (
    select 'card' as type, c.name, c.slug, s.code || ' · ' || c.number as meta, c.image_url,
           extensions.word_similarity(q.v, c.search_text) as score
      from public.cards c
      join public.sets s on s.id = c.set_id
      cross join q
     where q.v is not null and length(q.v) >= 2
       and exists (select 1 from public.listings l where l.card_id = c.id and l.status = 'active')
       and (c.search_text like '%' || q.v || '%' or q.v operator(extensions.<%) c.search_text)
  ),
  products as (
    select 'product' as type, pr.name, pr.slug,
           case pr.kind when 'sealed' then 'Nguyên seal' else 'Phụ kiện' end as meta, pr.image_url,
           extensions.word_similarity(q.v, pr.search_text) as score
      from public.products pr
      cross join q
     where q.v is not null and length(q.v) >= 2
       and exists (select 1 from public.listings l where l.product_id = pr.id and l.status = 'active')
       and (pr.search_text like '%' || q.v || '%' or q.v operator(extensions.<%) pr.search_text)
  )
  select coalesce(jsonb_agg(to_jsonb(x) - 'score'), '[]'::jsonb)
    from (
      select * from (select * from cards union all select * from products) u
       order by score desc, name
       limit 8
    ) x
$$;

-- ---------- Trang chi tiết ----------
create or replace function public.get_card(p_slug text)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', c.id, 'slug', c.slug, 'name', c.name, 'number', c.number, 'rarity', c.rarity,
    'image_url', c.image_url,
    'set', jsonb_build_object('code', s.code, 'slug', s.slug, 'name', s.name, 'release_date', s.release_date,
                              'total_cards', s.total_cards),
    'game', jsonb_build_object('slug', g.slug, 'name', g.name, 'color', g.color),
    'listings', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', l.id, 'condition', l.condition, 'language', l.language, 'finish', l.finish,
               'first_edition', l.first_edition, 'price', l.price, 'compare_at_price', l.compare_at_price,
               'available', greatest(l.stock - l.reserved, 0), 'max_per_customer', l.max_per_customer)
             order by l.language, l.finish, l.condition)
        from public.listings l where l.card_id = c.id and l.status = 'active'), '[]'),
    'graded', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', gi.id, 'grader', gi.grader, 'grade', gi.grade, 'cert_number', gi.cert_number,
               'price', gi.price, 'status', gi.status, 'front_image_url', gi.front_image_url)
             order by gi.grade desc)
        from public.graded_items gi where gi.card_id = c.id and gi.status in ('available', 'reserved')), '[]'),
    'other_printings', coalesce((
      select jsonb_agg(jsonb_build_object('slug', o.slug, 'name', o.name, 'number', o.number, 'rarity', o.rarity,
                                          'set_code', os.code, 'set_name', os.name, 'image_url', o.image_url))
        from public.cards o
        join public.sets os on os.id = o.set_id
       where o.id <> c.id and o.game_id = c.game_id
         and public.normalize_search(o.name) = public.normalize_search(c.name)
         and exists (select 1 from public.listings l where l.card_id = o.id and l.status = 'active')), '[]')
  )
  from public.cards c
  join public.sets s on s.id = c.set_id
  join public.games g on g.id = c.game_id
  where c.slug = p_slug
$$;

create or replace function public.get_product(p_slug text)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', pr.id, 'slug', pr.slug, 'name', pr.name, 'kind', pr.kind, 'description', pr.description,
    'image_url', pr.image_url,
    'game', case when g.id is null then null else jsonb_build_object('slug', g.slug, 'name', g.name, 'color', g.color) end,
    'set', case when s.id is null then null else jsonb_build_object('code', s.code, 'name', s.name, 'release_date', s.release_date) end,
    'listings', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', l.id, 'language', l.language, 'price', l.price, 'compare_at_price', l.compare_at_price,
               'available', greatest(l.stock - l.reserved, 0), 'max_per_customer', l.max_per_customer)
             order by l.language)
        from public.listings l where l.product_id = pr.id and l.status = 'active'), '[]')
  )
  from public.products pr
  left join public.games g on g.id = pr.game_id
  left join public.sets s on s.id = pr.set_id
  where pr.slug = p_slug
$$;

create or replace function public.get_graded_item(p_id uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', gi.id, 'grader', gi.grader, 'grade', gi.grade, 'cert_number', gi.cert_number,
    'language', gi.language, 'price', gi.price, 'status', gi.status, 'note', gi.note,
    'front_image_url', gi.front_image_url, 'back_image_url', gi.back_image_url,
    'card', jsonb_build_object('slug', c.slug, 'name', c.name, 'number', c.number, 'rarity', c.rarity,
                               'image_url', c.image_url),
    'set', jsonb_build_object('code', s.code, 'name', s.name),
    'game', jsonb_build_object('slug', g.slug, 'name', g.name, 'color', g.color)
  )
  from public.graded_items gi
  join public.cards c on c.id = gi.card_id
  join public.sets s on s.id = c.set_id
  join public.games g on g.id = c.game_id
  where gi.id = p_id and gi.status <> 'draft'
$$;

-- ---------- Admin: báo cáo ----------
create or replace function public.admin_dashboard()
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  v_tz text := 'Asia/Ho_Chi_Minh';
  v_today timestamptz := date_trunc('day', now() at time zone v_tz) at time zone v_tz;
begin
  if not public.is_staff() then
    raise exception 'FORBIDDEN';
  end if;

  return jsonb_build_object(
    'revenue_today', (select coalesce(sum(total), 0) from public.orders
                       where created_at >= v_today and status not in ('pending_payment', 'cancelled', 'refunded')),
    'revenue_7d', (select coalesce(sum(total), 0) from public.orders
                    where created_at >= v_today - interval '6 days' and status not in ('pending_payment', 'cancelled', 'refunded')),
    'revenue_30d', (select coalesce(sum(total), 0) from public.orders
                     where created_at >= v_today - interval '29 days' and status not in ('pending_payment', 'cancelled', 'refunded')),
    'orders_today', (select count(*) from public.orders where created_at >= v_today),
    'to_process', (select count(*) from public.orders where status in ('confirmed', 'paid', 'packing')),
    'awaiting_payment', (select count(*) from public.orders where status = 'pending_payment'),
    'daily', coalesce((
      select jsonb_agg(jsonb_build_object('day', (d at time zone v_tz)::date, 'revenue', coalesce(r.revenue, 0), 'orders', coalesce(r.orders, 0)) order by d)
        from generate_series(v_today - interval '13 days', v_today, interval '1 day') d
        left join (
          select date_trunc('day', created_at at time zone v_tz) as day, sum(total) as revenue, count(*) as orders
            from public.orders
           where created_at >= v_today - interval '13 days' and status not in ('pending_payment', 'cancelled', 'refunded')
           group by 1
        ) r on r.day = (d at time zone v_tz)::date
    ), '[]'),
    'best_sellers', coalesce((
      select jsonb_agg(x order by x ->> 'qty' desc) from (
        select jsonb_build_object('name', oi.snapshot ->> 'name', 'set_code', oi.snapshot ->> 'set_code',
                                  'condition', oi.snapshot ->> 'condition', 'qty', sum(oi.qty), 'revenue', sum(oi.line_total)) as x
          from public.order_items oi join public.orders o on o.id = oi.order_id
         where o.created_at >= now() - interval '30 days' and o.status not in ('pending_payment', 'cancelled', 'refunded')
         group by oi.snapshot ->> 'name', oi.snapshot ->> 'set_code', oi.snapshot ->> 'condition'
         order by sum(oi.qty) desc limit 10) t
    ), '[]'),
    'low_stock', coalesce((
      select jsonb_agg(jsonb_build_object('id', l.id, 'name', coalesce(c.name, p.name), 'set_code', s.code,
                                          'condition', l.condition, 'language', l.language, 'stock', l.stock))
        from (select * from public.listings where status = 'active' and stock <= 2 order by stock limit 10) l
        left join public.cards c on c.id = l.card_id
        left join public.sets s on s.id = c.set_id
        left join public.products p on p.id = l.product_id
    ), '[]'),
    'slow_movers', coalesce((
      select jsonb_agg(jsonb_build_object('id', l.id, 'name', coalesce(c.name, p.name), 'set_code', s.code,
                                          'condition', l.condition, 'stock', l.stock, 'price', l.price,
                                          'since', l.created_at::date))
        from (
          select * from public.listings li
           where li.status = 'active' and li.stock > 0 and li.created_at < now() - interval '60 days'
             and not exists (select 1 from public.order_items oi join public.orders o on o.id = oi.order_id
                              where oi.listing_id = li.id and o.created_at >= now() - interval '60 days')
           order by li.stock * li.price desc limit 10
        ) l
        left join public.cards c on c.id = l.card_id
        left join public.sets s on s.id = c.set_id
        left join public.products p on p.id = l.product_id
    ), '[]')
  );
end;
$$;

-- ---------- Admin: nhập hàng loạt từ CSV ----------
-- Mỗi dòng: game, set_code, set_name, number, name, rarity, image_url,
--           condition, language, finish, first_edition, price, stock, sku
-- Chạy với quyền của nhân viên đang đăng nhập (RLS + nhật ký thao tác áp dụng bình thường).
create or replace function public.import_card_listings(p_rows jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  r jsonb;
  v_game_id uuid;
  v_set_id uuid;
  v_card_id uuid;
  v_inserted int := 0;
  v_updated int := 0;
  v_was_insert boolean;
begin
  if not public.is_staff() then
    raise exception 'FORBIDDEN';
  end if;

  for r in select * from jsonb_array_elements(p_rows) loop
    select id into v_game_id from public.games where slug = r ->> 'game';
    if v_game_id is null then
      raise exception 'Không có game "%"', r ->> 'game';
    end if;

    insert into public.sets (game_id, code, slug, name)
    values (v_game_id, upper(r ->> 'set_code'), public.slugify(r ->> 'set_code'),
            coalesce(nullif(r ->> 'set_name', ''), upper(r ->> 'set_code')))
    on conflict (game_id, slug) do update
      set name = coalesce(nullif(excluded.name, upper(excluded.code)), public.sets.name)
    returning id into v_set_id;

    insert into public.cards (set_id, game_id, number, name, rarity, image_url, slug)
    values (v_set_id, v_game_id, r ->> 'number', r ->> 'name', nullif(r ->> 'rarity', ''), nullif(r ->> 'image_url', ''),
            public.card_slug(r ->> 'set_code', r ->> 'number', r ->> 'name'))
    on conflict (set_id, number, name) do update
      set rarity = coalesce(excluded.rarity, public.cards.rarity),
          image_url = coalesce(excluded.image_url, public.cards.image_url)
    returning id into v_card_id;

    insert into public.listings (card_id, condition, language, finish, first_edition, price, stock, sku, status)
    values (v_card_id, (r ->> 'condition')::public.card_condition,
            coalesce(nullif(r ->> 'language', ''), 'EN')::public.card_language,
            coalesce(nullif(r ->> 'finish', ''), 'normal')::public.card_finish,
            coalesce((r ->> 'first_edition')::boolean, false),
            (r ->> 'price')::bigint, (r ->> 'stock')::int, nullif(r ->> 'sku', ''), 'active')
    on conflict (card_id, condition, language, finish, first_edition) where card_id is not null
    do update set price = excluded.price, stock = greatest(excluded.stock, public.listings.reserved),
                  sku = coalesce(excluded.sku, public.listings.sku), status = 'active'
    returning (xmax = 0) into v_was_insert;

    if v_was_insert then
      v_inserted := v_inserted + 1;
    else
      v_updated := v_updated + 1;
    end if;
  end loop;

  return jsonb_build_object('inserted', v_inserted, 'updated', v_updated);
end;
$$;

-- ---------- Quyền gọi hàm ----------
-- Mặc định Supabase cho anon/authenticated gọi mọi hàm; thu lại rồi cấp đúng chỗ.
revoke execute on all functions in schema public from public, anon, authenticated;

-- Dùng trong RLS, trigger, chỉ mục: ai cũng cần.
grant execute on function public.is_staff(), public.is_admin(),
  public.f_unaccent(text), public.normalize_search(text), public.slugify(text), public._jarr(jsonb),
  public.card_slug(text, text, text),
  public.set_updated_at(), public.cards_before_write(), public.products_before_write()
  to anon, authenticated;

-- Đọc danh mục, tra cứu đơn, xem trước mã giảm giá.
grant execute on function public.browse_cards(jsonb), public.browse_products(jsonb), public.browse_graded(jsonb),
  public.catalog_facets(text, text), public.search_suggest(text), public.get_card(text),
  public.get_product(text), public.get_graded_item(uuid), public.track_order(text, text),
  public.preview_coupon(text, bigint)
  to anon, authenticated;

-- Người đã có phiên (kể cả ẩn danh): giỏ hàng, hủy đơn của mình.
grant execute on function public.reserve_item(uuid, int), public.reserve_graded(uuid),
  public.set_hold_qty(uuid, int), public.release_hold(uuid), public.cancel_my_order(uuid)
  to authenticated;

-- Nhân viên (hàm tự kiểm tra is_staff).
grant execute on function public.admin_dashboard(), public.import_card_listings(jsonb),
  public.confirm_manual_payment(uuid), public.update_order_status(uuid, public.order_status, text)
  to authenticated;

-- place_order, mark_order_paid, record_payment_failure, transfer_guest_data,
-- release_expired_holds, expire_unpaid_orders và các hàm _nội bộ: chỉ service_role.
grant execute on all functions in schema public to service_role;
