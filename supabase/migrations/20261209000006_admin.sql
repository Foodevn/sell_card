-- Hàm phụ cho trang quản trị: đọc email từ auth.users (PostgREST không truy cập được schema auth).

-- Tìm tài khoản theo email để cấp quyền nhân viên. Chỉ server (service_role) gọi.
create or replace function public.find_user_by_email(p_email text)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select id from auth.users where lower(email) = lower(trim(p_email)) and not is_anonymous limit 1
$$;
revoke execute on function public.find_user_by_email(text) from public, anon, authenticated;
grant execute on function public.find_user_by_email(text) to service_role;

-- Danh sách nhân viên kèm email và họ tên.
create or replace function public.staff_directory()
returns table (user_id uuid, role public.staff_role, email text, full_name text, created_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_staff() then
    raise exception 'FORBIDDEN';
  end if;
  return query
    select s.user_id, s.role, u.email::text, p.full_name, s.created_at
      from public.staff s
      join auth.users u on u.id = s.user_id
      left join public.profiles p on p.id = s.user_id
     order by s.created_at;
end;
$$;

-- Nhật ký thao tác, mới nhất trước, kèm email người làm.
create or replace function public.audit_log_page(p_entity text default null, p_limit int default 50, p_offset int default 0)
returns table (id bigint, actor_email text, action text, entity text, entity_id text, diff jsonb, created_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_staff() then
    raise exception 'FORBIDDEN';
  end if;
  return query
    select a.id, u.email::text, a.action, a.entity, a.entity_id, a.diff, a.created_at
      from public.audit_logs a
      left join auth.users u on u.id = a.actor_id
     where p_entity is null or a.entity = p_entity
     order by a.id desc
     limit least(greatest(p_limit, 1), 200) offset greatest(p_offset, 0);
end;
$$;

revoke execute on function public.staff_directory(), public.audit_log_page(text, int, int) from public, anon;
grant execute on function public.staff_directory(), public.audit_log_page(text, int, int) to authenticated, service_role;

-- Hàm thuần, không đọc dữ liệu: nhân viên dùng để tạo slug lá bài giống hệt lúc nhập CSV.
grant execute on function public.card_slug(text, text, text), public.slugify(text) to authenticated;
