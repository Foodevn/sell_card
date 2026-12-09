-- =====================================================================
-- Dữ liệu mẫu cho môi trường dev (npm run db:reset).
-- Tài khoản test (mật khẩu: password123):
--   admin@cardvault.test     – quản trị (vào /admin)
--   customer@cardvault.test  – khách hàng
-- Điện thoại test (OTP 123456): +84900000001
-- =====================================================================

-- ---------- Tài khoản ----------
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) values
  ('00000000-0000-0000-0000-000000000000', '11111111-1111-1111-1111-111111111111', 'authenticated', 'authenticated',
   'admin@cardvault.test', extensions.crypt('password123', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"full_name":"Quản trị viên"}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '22222222-2222-2222-2222-222222222222', 'authenticated', 'authenticated',
   'customer@cardvault.test', extensions.crypt('password123', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"full_name":"Nguyễn Văn Khách"}', now(), now(), '', '', '', '');

insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), u.id, u.id::text,
       jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
       'email', now(), now(), now()
  from auth.users u
 where u.id in ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222');

insert into public.staff (user_id, role) values ('11111111-1111-1111-1111-111111111111', 'admin');

update public.profiles set phone = '0900000002' where id = '22222222-2222-2222-2222-222222222222';

insert into public.addresses (user_id, full_name, phone, province_id, province_name, district_id, district_name,
                              ward_code, ward_name, detail, is_default)
values ('22222222-2222-2222-2222-222222222222', 'Nguyễn Văn Khách', '0900000002', 202, 'Hồ Chí Minh', 1442,
        'Quận 1', '20109', 'Phường Bến Nghé', '12 Lê Lợi', true);

-- ---------- Game ----------
insert into public.games (slug, name, color, sort_order) values
  ('pokemon', 'Pokémon TCG', '#E3B505', 1),
  ('one-piece', 'One Piece Card Game', '#D7263D', 2),
  ('yugioh', 'Yu-Gi-Oh!', '#6C3FC5', 3),
  ('mtg', 'Magic: The Gathering', '#1B998B', 4);

-- ---------- Set ----------
insert into public.sets (game_id, code, slug, name, release_date, total_cards)
select g.id, s.code, lower(s.code), s.name, s.release_date::date, s.total
  from (values
    ('pokemon', 'SV08', 'Surging Sparks', '2024-11-08', 191),
    ('pokemon', 'SV07', 'Stellar Crown', '2024-09-13', 142),
    ('pokemon', 'MEW', 'Scarlet & Violet 151', '2023-09-22', 165),
    ('one-piece', 'OP09', 'Emperors in the New World', '2024-12-13', 121),
    ('one-piece', 'OP07', '500 Years in the Future', '2024-06-28', 119),
    ('yugioh', 'LOB', 'Legend of Blue Eyes White Dragon', '2002-03-08', 126),
    ('mtg', 'LTR', 'The Lord of the Rings: Tales of Middle-earth', '2023-06-23', 281),
    ('mtg', 'DMU', 'Dominaria United', '2022-09-09', 281)
  ) as s(game, code, name, release_date, total)
  join public.games g on g.slug = s.game;

-- ---------- Lá bài ----------
insert into public.cards (set_id, game_id, number, name, rarity, slug)
select s.id, s.game_id, c.number, c.name, c.rarity,
       public.card_slug(s.code, c.number, c.name)
  from (values
    ('SV08', '238/191', 'Pikachu ex', 'Special Illustration Rare'),
    ('SV08', '057/191', 'Pikachu ex', 'Double Rare'),
    ('SV08', '239/191', 'Latias ex', 'Special Illustration Rare'),
    ('SV08', '242/191', 'Alolan Exeggutor ex', 'Special Illustration Rare'),
    ('SV08', '076/191', 'Latios', 'Rare'),
    ('SV07', '170/142', 'Terapagos ex', 'Special Illustration Rare'),
    ('SV07', '128/142', 'Terapagos ex', 'Double Rare'),
    ('SV07', '149/142', 'Sandy Shocks', 'Illustration Rare'),
    ('MEW', '199/165', 'Charizard ex', 'Special Illustration Rare'),
    ('MEW', '006/165', 'Charizard ex', 'Double Rare'),
    ('MEW', '173/165', 'Pikachu', 'Illustration Rare'),
    ('MEW', '166/165', 'Bulbasaur', 'Illustration Rare'),
    ('MEW', '151/165', 'Mew ex', 'Double Rare'),
    ('MEW', '203/165', 'Erika''s Invitation', 'Special Illustration Rare'),
    ('OP09', 'OP09-119', 'Monkey.D.Luffy', 'Secret Rare'),
    ('OP09', 'OP09-004', 'Shanks', 'Super Rare'),
    ('OP09', 'OP09-061', 'Marshall.D.Teach', 'Super Rare'),
    ('OP07', 'OP07-051', 'Boa Hancock', 'Super Rare'),
    ('OP07', 'OP07-109', 'Vegapunk', 'Super Rare'),
    ('LOB', 'LOB-001', 'Blue-Eyes White Dragon', 'Ultra Rare'),
    ('LOB', 'LOB-005', 'Dark Magician', 'Ultra Rare'),
    ('LOB', 'LOB-070', 'Red-Eyes B. Dragon', 'Ultra Rare'),
    ('LOB', 'LOB-124', 'Exodia the Forbidden One', 'Ultra Rare'),
    ('LTR', '246', 'The One Ring', 'Mythic Rare'),
    ('LTR', '214', 'Sauron, the Dark Lord', 'Mythic Rare'),
    ('DMU', '107', 'Sheoldred, the Apocalypse', 'Mythic Rare')
  ) as c(set_code, number, name, rarity)
  join public.sets s on s.code = c.set_code;

-- ---------- Listings thẻ lẻ: (lá, tình trạng, ngôn ngữ, finish, 1st ed, giá, tồn kho) ----------
insert into public.listings (card_id, condition, language, finish, first_edition, price, stock, sku)
select c.id, l.condition::public.card_condition, l.language::public.card_language, l.finish::public.card_finish,
       l.first_edition, l.price, l.stock,
       upper(s.code || '-' || split_part(c.number, '/', 1) || '-' || l.condition || '-' || l.language
             || case when l.finish = 'normal' then '' else '-' || upper(left(l.finish, 1)) end
             || case when l.first_edition then '-1ED' else '' end)
  from (values
    ('SV08', '238/191', 'NM', 'EN', 'holo', false, 3450000, 3),
    ('SV08', '238/191', 'LP', 'EN', 'holo', false, 2950000, 1),
    ('SV08', '238/191', 'NM', 'JP', 'holo', false, 2600000, 2),
    ('SV08', '057/191', 'NM', 'EN', 'holo', false, 95000, 14),
    ('SV08', '239/191', 'NM', 'EN', 'holo', false, 1250000, 2),
    ('SV08', '242/191', 'NM', 'EN', 'holo', false, 890000, 4),
    ('SV08', '076/191', 'NM', 'EN', 'normal', false, 15000, 40),
    ('SV08', '076/191', 'NM', 'EN', 'reverse_holo', false, 35000, 12),
    ('SV07', '170/142', 'NM', 'EN', 'holo', false, 2350000, 2),
    ('SV07', '128/142', 'NM', 'EN', 'holo', false, 120000, 9),
    ('SV07', '149/142', 'NM', 'EN', 'holo', false, 260000, 5),
    ('MEW', '199/165', 'NM', 'EN', 'holo', false, 4800000, 2),
    ('MEW', '199/165', 'LP', 'EN', 'holo', false, 4100000, 1),
    ('MEW', '199/165', 'NM', 'JP', 'holo', false, 3900000, 3),
    ('MEW', '006/165', 'NM', 'EN', 'holo', false, 180000, 10),
    ('MEW', '173/165', 'NM', 'EN', 'holo', false, 650000, 4),
    ('MEW', '166/165', 'NM', 'EN', 'holo', false, 540000, 0),
    ('MEW', '151/165', 'NM', 'EN', 'holo', false, 110000, 8),
    ('MEW', '203/165', 'NM', 'EN', 'holo', false, 1750000, 1),
    ('OP09', 'OP09-119', 'NM', 'JP', 'holo', false, 5200000, 1),
    ('OP09', 'OP09-004', 'NM', 'EN', 'holo', false, 450000, 6),
    ('OP09', 'OP09-004', 'NM', 'JP', 'holo', false, 380000, 4),
    ('OP09', 'OP09-061', 'NM', 'EN', 'holo', false, 320000, 3),
    ('OP07', 'OP07-051', 'NM', 'EN', 'holo', false, 690000, 2),
    ('OP07', 'OP07-109', 'NM', 'EN', 'holo', false, 210000, 5),
    ('LOB', 'LOB-001', 'LP', 'EN', 'holo', true, 12500000, 1),
    ('LOB', 'LOB-001', 'MP', 'EN', 'holo', false, 2800000, 1),
    ('LOB', 'LOB-005', 'LP', 'EN', 'holo', false, 1900000, 2),
    ('LOB', 'LOB-070', 'MP', 'EN', 'holo', false, 1200000, 1),
    ('LOB', 'LOB-124', 'HP', 'EN', 'holo', false, 950000, 1),
    ('LTR', '246', 'NM', 'EN', 'normal', false, 1650000, 2),
    ('LTR', '214', 'NM', 'EN', 'normal', false, 520000, 3),
    ('DMU', '107', 'NM', 'EN', 'normal', false, 1450000, 2),
    ('DMU', '107', 'LP', 'EN', 'normal', false, 1250000, 1)
  ) as l(set_code, number, condition, language, finish, first_edition, price, stock)
  join public.sets s on s.code = l.set_code
  join public.cards c on c.set_id = s.id and c.number = l.number;

-- ---------- Hàng nguyên seal và phụ kiện ----------
insert into public.products (kind, game_id, set_id, name, slug, description)
select p.kind::public.product_kind, g.id, s.id, p.name, public.slugify(p.name), p.description
  from (values
    ('sealed', 'pokemon', 'SV08', 'Surging Sparks Booster Box', '36 gói, mỗi gói 10 lá. Hàng chính hãng, còn nguyên seal.'),
    ('sealed', 'pokemon', 'SV08', 'Surging Sparks Elite Trainer Box', '9 gói bài, sleeve, xúc xắc, hộp đựng.'),
    ('sealed', 'pokemon', 'MEW', 'Scarlet & Violet 151 Booster Bundle', '6 gói bài Pokémon 151.'),
    ('sealed', 'one-piece', 'OP09', 'OP-09 Emperors in the New World Booster Box', '24 gói, mỗi gói 6 lá.'),
    ('accessory', null, null, 'Dragon Shield Matte Sleeves (100)', 'Sleeve cỡ chuẩn 63×88 mm, mặt nhám.'),
    ('accessory', null, null, 'Ultra Pro Toploader 35pt (25)', 'Khung cứng bảo vệ thẻ lẻ.'),
    ('accessory', null, null, 'Ultra Pro 9-Pocket Binder', 'Album 360 ô, khóa kéo.'),
    ('accessory', null, null, 'Playmat Tech Grid 60x35', 'Thảm chơi cao su, in lưới Tech Grid.')
  ) as p(kind, game, set_code, name, description)
  left join public.games g on g.slug = p.game
  left join public.sets s on s.code = p.set_code;

insert into public.listings (product_id, language, price, stock, max_per_customer, sku)
select pr.id, l.language::public.card_language, l.price, l.stock, l.max_per_customer, l.sku
  from (values
    ('Surging Sparks Booster Box', 'EN', 3900000, 6, 2, 'SV08-BB-EN'),
    ('Surging Sparks Elite Trainer Box', 'EN', 1350000, 10, null, 'SV08-ETB-EN'),
    ('Scarlet & Violet 151 Booster Bundle', 'EN', 950000, 0, null, 'MEW-BUNDLE-EN'),
    ('OP-09 Emperors in the New World Booster Box', 'JP', 2850000, 4, 2, 'OP09-BB-JP'),
    ('Dragon Shield Matte Sleeves (100)', 'EN', 280000, 50, null, 'ACC-DS-MATTE'),
    ('Ultra Pro Toploader 35pt (25)', 'EN', 90000, 80, null, 'ACC-UP-TL35'),
    ('Ultra Pro 9-Pocket Binder', 'EN', 650000, 12, null, 'ACC-UP-BINDER9'),
    ('Playmat Tech Grid 60x35', 'EN', 390000, 20, null, 'ACC-PLAYMAT-GRID')
  ) as l(name, language, price, stock, max_per_customer, sku)
  join public.products pr on pr.name = l.name;

-- ---------- Thẻ đã grade ----------
insert into public.graded_items (card_id, grader, grade, cert_number, language, price, status, note)
select c.id, g.grader::public.grader, g.grade, g.cert, g.language::public.card_language, g.price, 'available', g.note
  from (values
    ('MEW', '199/165', 'PSA', 10, '87654321', 'EN', 11500000, 'Gem Mint, viền đều.'),
    ('SV08', '238/191', 'PSA', 10, '91234567', 'EN', 8900000, null),
    ('SV08', '238/191', 'CGC', 9.5, '4123456001', 'EN', 4900000, null),
    ('LOB', 'LOB-001', 'PSA', 8, '55667788', 'EN', 24000000, '1st Edition.'),
    ('OP09', 'OP09-119', 'BGS', 9.5, '0012345678', 'JP', 9800000, null),
    ('MEW', '173/165', 'CGC', 10, '4123456002', 'EN', 2100000, 'Pristine 10.')
  ) as g(set_code, number, grader, grade, cert, language, price, note)
  join public.sets s on s.code = g.set_code
  join public.cards c on c.set_id = s.id and c.number = g.number;

-- ---------- Mã giảm giá ----------
insert into public.coupons (code, type, value, min_total, max_discount, max_uses) values
  ('WELCOME10', 'percent', 10, 300000, 100000, 1000),
  ('GIAM50K', 'fixed', 50000, 500000, null, 200);
