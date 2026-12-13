-- =====================================================================
--  DỮ LIỆU MẪU CHO tcg_shop_schema.sql
--
--  Cách chạy: chạy tcg_shop_schema.sql trước, rồi dán CẢ file này vào
--  Supabase Dashboard > SQL Editor > Run. Chỉ chạy 1 lần trên database mới:
--  nếu đã có dữ liệu, file dừng ngay và không ghi gì.
--  Chạy bằng SQL Editor (role postgres) nên không bị RLS chặn.
--
--  Tên thẻ, số thứ tự, giá, tồn kho, số chứng nhận, ngày phát hành là dữ liệu mẫu,
--  lấy theo dữ liệu mẫu của app (sell_card_web/src/repositories/sample-data).
--  Khách đặt đơn là người tự đặt tên; số điện thoại dạng 0900xxxxxx.
--
--  File KHÔNG tạo tài khoản (không để mật khẩu trong repo). Tạo tài khoản test:
--    1. Dashboard > Authentication > Users > Add user > Create new user
--       (tick "Auto Confirm User"). Trigger tự tạo dòng trong profiles.
--    2. Nâng quyền:
--         UPDATE public.profiles SET role = 'ADMIN'
--         WHERE id = (SELECT id FROM auth.users WHERE email = '<email>');
--    3. (Tuỳ chọn) Gắn vài đơn mẫu vào tài khoản khách để thử trang "Đơn của tôi":
--         UPDATE public.orders SET user_id = (SELECT id FROM auth.users WHERE email = '<email>')
--         WHERE order_code IN ('DH0001', 'DH0003', 'DH0005');
--
--  Quy ước tồn kho dùng trong file:
--    * products.stock = tổng inventory_transactions của sản phẩm đó (tính lại ở cuối file)
--    * Đơn PENDING chỉ giữ hàng (products.reserved), chưa trừ kho
--    * Đơn PAID / SHIPPING / COMPLETED đã trừ kho (dòng SALE)
--    * Đơn CANCELLED không trừ kho; đơn REFUNDED có SALE rồi RETURN trả lại kho
-- =====================================================================

BEGIN;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM games) THEN
        RAISE EXCEPTION 'Database đã có dữ liệu (bảng games không trống): seed chỉ chạy 1 lần trên database mới.';
    END IF;
END $$;

-- ---------------------------------------------------------------------
-- 1. GAME, SET, LÁ BÀI
-- ---------------------------------------------------------------------

-- slug khớp GAME_CODES trong sell_card_web/src/constants/games.ts.
-- "Phụ kiện" không phải game: schema bắt buộc products.set_id, nên phụ kiện
-- dùng chung game + set riêng (theo mẹo ghi ở bảng card_sets).
INSERT INTO games (name, slug) VALUES
    ('Pokémon',              'pokemon'),
    ('One Piece',            'one-piece'),
    ('Yu-Gi-Oh!',            'yugioh'),
    ('Magic: The Gathering', 'mtg'),
    ('Phụ kiện',             'accessories');

-- Mã set trong file này không trùng giữa các game, nên các lệnh sau tìm set chỉ bằng code.
INSERT INTO card_sets (game_id, name, code, release_date)
SELECT g.id, v.name, v.code, v.release_date::date
FROM (VALUES
    ('pokemon',     'Surging Sparks',                              'SV08', '2024-11-08'),
    ('pokemon',     'Prismatic Evolutions',                        'PRE',  '2025-01-17'),
    ('pokemon',     '151',                                         'MEW',  '2023-09-22'),
    ('pokemon',     'Obsidian Flames',                             'OBF',  '2023-08-11'),
    ('pokemon',     'Evolving Skies',                              'EVS',  '2021-08-27'),
    ('pokemon',     'Base Set',                                    'BS',   '1999-01-09'),
    ('pokemon',     'Pokémon Card 151 (JP)',                       'SV2a', '2023-06-16'),
    ('one-piece',   'Romance Dawn',                                'OP01', '2022-12-02'),
    ('one-piece',   'Awakening of the New Era',                    'OP05', NULL),
    ('yugioh',      'Legend of Blue Eyes White Dragon',            'LOB',  '2002-03-08'),
    ('yugioh',      'Metal Raiders',                               'MRD',  '2002-06-26'),
    ('yugioh',      '25th Anniversary Rarity Collection',          'RA01', NULL),
    ('mtg',         'The Lord of the Rings: Tales of Middle-earth','LTR',  '2023-06-23'),
    ('mtg',         'Modern Horizons 2',                           'MH2',  '2021-06-18'),
    ('mtg',         'Bloomburrow',                                 'BLB',  '2024-08-02'),
    ('accessories', 'Phụ kiện chung',                              'ACC',  NULL)
) AS v(game_slug, name, code, release_date)
JOIN games g ON g.slug = v.game_slug;

INSERT INTO cards (set_id, card_number, name, rarity, card_type)
SELECT s.id, v.card_number, v.name, v.rarity, v.card_type
FROM (VALUES
    -- Pokémon
    ('SV08', '238/191',    'Pikachu ex',                  'Special Illustration Rare',  'Pokémon'),
    ('SV08', '239/191',    'Latias ex',                   'Special Illustration Rare',  'Pokémon'),
    ('SV08', '076/191',    'Milotic',                     'Uncommon',                   'Pokémon'),
    ('PRE',  '161/131',    'Umbreon ex',                  'Special Illustration Rare',  'Pokémon'),
    ('PRE',  '074/131',    'Eevee',                       'Common',                     'Pokémon'),
    ('MEW',  '199/165',    'Charizard ex',                'Special Illustration Rare',  'Pokémon'),
    ('MEW',  '205/165',    'Mew ex',                      'Hyper Rare',                 'Pokémon'),
    ('MEW',  '203/165',    'Erika''s Invitation',         'Special Illustration Rare',  'Trainer'),
    ('MEW',  '025/165',    'Pikachu',                     'Common',                     'Pokémon'),
    ('OBF',  '223/197',    'Charizard ex',                'Special Illustration Rare',  'Pokémon'),
    ('EVS',  '215/203',    'Umbreon VMAX',                'Alternate Art',              'Pokémon'),
    ('EVS',  '218/203',    'Rayquaza VMAX',               'Alternate Art',              'Pokémon'),
    ('BS',   '4/102',      'Charizard',                   'Holo Rare',                  'Pokémon'),
    ('BS',   '2/102',      'Blastoise',                   'Holo Rare',                  'Pokémon'),
    ('SV2a', '201/165',    'Charizard ex',                'Special Illustration Rare',  'Pokémon'),
    -- One Piece
    ('OP01', 'OP01-001',   'Roronoa Zoro',                'Leader',                     'Leader'),
    ('OP01', 'OP01-120',   'Shanks',                      'Secret Rare',                'Character'),
    ('OP01', 'OP01-047',   'Trafalgar Law',               'Super Rare',                 'Character'),
    ('OP01', 'OP01-016',   'Nami',                        'Rare',                       'Character'),
    ('OP05', 'OP05-119',   'Monkey.D.Luffy',              'Secret Rare',                'Character'),
    -- Yu-Gi-Oh!
    ('LOB',  'LOB-001',    'Blue-Eyes White Dragon',      'Ultra Rare',                 'Monster'),
    ('LOB',  'LOB-070',    'Red-Eyes B. Dragon',          'Ultra Rare',                 'Monster'),
    ('LOB',  'LOB-119',    'Pot of Greed',                'Rare',                       'Spell'),
    ('MRD',  'MRD-138',    'Mirror Force',                'Ultra Rare',                 'Trap'),
    ('RA01', 'RA01-EN008', 'Ash Blossom & Joyous Spring', 'Quarter Century Secret Rare','Monster'),
    -- Magic: The Gathering
    ('LTR',  '246',        'The One Ring',                'Mythic Rare',                'Artifact'),
    ('LTR',  '103',        'Orcish Bowmasters',           'Rare',                       'Creature'),
    ('MH2',  '138',        'Ragavan, Nimble Pilferer',    'Mythic Rare',                'Creature'),
    ('MH2',  '267',        'Counterspell',                'Uncommon',                   'Instant')
) AS v(set_code, card_number, name, rarity, card_type)
JOIN card_sets s ON s.code = v.set_code;

-- ---------------------------------------------------------------------
-- 2. LOẠI SẢN PHẨM & SẢN PHẨM
-- ---------------------------------------------------------------------

INSERT INTO product_types (code, name, requires_card, can_contain, sort_order) VALUES
    ('SINGLE',    'Thẻ lẻ',            TRUE,  FALSE, 1),
    ('GRADED',    'Thẻ đã chấm điểm',  TRUE,  FALSE, 2),
    ('PACK',      'Booster Pack',      FALSE, FALSE, 3),
    ('BOX',       'Booster Box',       FALSE, TRUE,  4),
    ('ETB',       'Elite Trainer Box', FALSE, TRUE,  5),
    ('ACCESSORY', 'Phụ kiện',          FALSE, FALSE, 6);

-- stock ở các lệnh dưới = số nhập ban đầu; phần 3 ghi lịch sử kho rồi tính lại stock.

-- Thẻ lẻ (grade NULL) và thẻ đã chấm điểm (có grade, condition NULL).
-- Tên tự ghép kiểu nhãn: "Pikachu ex · SV08 238/191 · NM", "Umbreon VMAX · EVS 215/203 · PSA 10".
INSERT INTO products (set_id, card_id, type_id, sku, name, description, language, condition, is_foil, grade, price, stock)
SELECT c.set_id, c.id, t.id, v.sku,
       concat_ws(' · ', c.name, s.code || ' ' || c.card_number, COALESCE(v.grade, v.cond), NULLIF(v.lang, 'EN')),
       v.description, v.lang, v.cond::card_condition, v.is_foil, v.grade, v.price, v.stock
FROM (VALUES
    -- Pokémon
    ('SV08', '238/191',    'PKM-SV08-238-NM',     'EN', 'NM', TRUE,  NULL,     3500000,  2, NULL),
    ('SV08', '238/191',    'PKM-SV08-238-LP',     'EN', 'LP', TRUE,  NULL,     2900000,  1, NULL),
    ('SV08', '239/191',    'PKM-SV08-239-NM',     'EN', 'NM', TRUE,  NULL,     1350000,  2, NULL),
    ('SV08', '076/191',    'PKM-SV08-076-NM',     'EN', 'NM', FALSE, NULL,       12000, 18, NULL),
    ('SV08', '076/191',    'PKM-SV08-076-LP',     'EN', 'LP', FALSE, NULL,        9000,  6, NULL),
    ('PRE',  '161/131',    'PKM-PRE-161-NM',      'EN', 'NM', TRUE,  NULL,    24500000,  1, NULL),
    ('PRE',  '074/131',    'PKM-PRE-074-NM',      'EN', 'NM', FALSE, NULL,       18000, 30, NULL),
    ('PRE',  '074/131',    'PKM-PRE-074-LP',      'EN', 'LP', FALSE, NULL,       14000, 12, NULL),
    ('MEW',  '199/165',    'PKM-MEW-199-NM',      'EN', 'NM', TRUE,  NULL,     3300000,  2, NULL),
    ('MEW',  '199/165',    'PKM-MEW-199-LP',      'EN', 'LP', TRUE,  NULL,     2800000,  1, NULL),
    ('MEW',  '205/165',    'PKM-MEW-205-NM',      'EN', 'NM', TRUE,  NULL,     1150000,  3, NULL),
    ('MEW',  '203/165',    'PKM-MEW-203-NM',      'EN', 'NM', TRUE,  NULL,     2100000,  1, NULL),
    ('MEW',  '025/165',    'PKM-MEW-025-NM',      'EN', 'NM', FALSE, NULL,       15000, 24, NULL),
    ('OBF',  '223/197',    'PKM-OBF-223-NM',      'EN', 'NM', TRUE,  NULL,     4200000,  1, NULL),
    ('OBF',  '223/197',    'PKM-OBF-223-LP',      'EN', 'LP', TRUE,  NULL,     3600000,  2, NULL),
    ('EVS',  '215/203',    'PKM-EVS-215-NM',      'EN', 'NM', TRUE,  NULL,    42000000,  1, NULL),
    ('EVS',  '218/203',    'PKM-EVS-218-LP',      'EN', 'LP', TRUE,  NULL,    21500000,  1, NULL),
    ('BS',   '2/102',      'PKM-BS-002-LP',       'EN', 'LP', TRUE,  NULL,     3600000,  1, NULL),
    ('BS',   '2/102',      'PKM-BS-002-MP',       'EN', 'MP', TRUE,  NULL,     2900000,  2, NULL),
    ('SV2a', '201/165',    'PKM-SV2A-201-NM-JP',  'JP', 'NM', TRUE,  NULL,     2300000,  2, NULL),
    ('EVS',  '215/203',    'PKM-EVS-215-PSA10',   'EN', NULL, TRUE,  'PSA 10', 92000000,  1, 'PSA · số chứng nhận 90157724'),
    ('BS',   '4/102',      'PKM-BS-004-PSA8',     'EN', NULL, TRUE,  'PSA 8',  33000000,  1, 'PSA · số chứng nhận 61048832'),
    -- One Piece
    ('OP01', 'OP01-001',   'OP-OP01-001-NM',      'EN', 'NM', FALSE, NULL,       60000,  8, NULL),
    ('OP01', 'OP01-120',   'OP-OP01-120-NM',      'EN', 'NM', TRUE,  NULL,     2100000,  1, NULL),
    ('OP01', 'OP01-047',   'OP-OP01-047-NM',      'EN', 'NM', TRUE,  NULL,      190000,  3, NULL),
    ('OP01', 'OP01-016',   'OP-OP01-016-NM',      'EN', 'NM', FALSE, NULL,       35000, 10, NULL),
    ('OP05', 'OP05-119',   'OP-OP05-119-NM',      'EN', 'NM', TRUE,  NULL,     6600000,  1, NULL),
    ('OP05', 'OP05-119',   'OP-OP05-119-NM-JP',   'JP', 'NM', TRUE,  NULL,     5300000,  2, NULL),
    -- Yu-Gi-Oh!
    ('LOB',  'LOB-070',    'YGO-LOB-070-LP',      'EN', 'LP', TRUE,  NULL,     1700000,  1, NULL),
    ('LOB',  'LOB-070',    'YGO-LOB-070-MP',      'EN', 'MP', TRUE,  NULL,     1400000,  2, NULL),
    ('LOB',  'LOB-119',    'YGO-LOB-119-LP',      'EN', 'LP', FALSE, NULL,      160000,  3, NULL),
    ('MRD',  'MRD-138',    'YGO-MRD-138-LP',      'EN', 'LP', TRUE,  NULL,      650000,  1, NULL),
    ('MRD',  'MRD-138',    'YGO-MRD-138-MP',      'EN', 'MP', TRUE,  NULL,      520000,  3, NULL),
    ('RA01', 'RA01-EN008', 'YGO-RA01-008-NM',     'EN', 'NM', TRUE,  NULL,     1250000,  1, NULL),
    ('LOB',  'LOB-001',    'YGO-LOB-001-PSA7',    'EN', NULL, TRUE,  'PSA 7',  18000000,  1, '1st Edition · PSA · số chứng nhận 55018273'),
    -- Magic: The Gathering
    ('LTR',  '246',        'MTG-LTR-246-NM',      'EN', 'NM', FALSE, NULL,     1750000,  2, NULL),
    ('LTR',  '246',        'MTG-LTR-246-LP',      'EN', 'LP', FALSE, NULL,     1500000,  1, NULL),
    ('LTR',  '103',        'MTG-LTR-103-NM',      'EN', 'NM', FALSE, NULL,      720000,  3, NULL),
    ('MH2',  '138',        'MTG-MH2-138-NM',      'EN', 'NM', FALSE, NULL,     1400000,  1, NULL),
    ('MH2',  '267',        'MTG-MH2-267-NM',      'EN', 'NM', FALSE, NULL,       22000, 14, NULL),
    ('MH2',  '138',        'MTG-MH2-138-PSA10',   'EN', NULL, FALSE, 'PSA 10',  4600000,  1, 'PSA · số chứng nhận 79032255')
) AS v(set_code, card_number, sku, lang, cond, is_foil, grade, price, stock, description)
JOIN card_sets     s ON s.code = v.set_code
JOIN cards         c ON c.set_id = s.id AND c.card_number = v.card_number
JOIN product_types t ON t.code = CASE WHEN v.grade IS NULL THEN 'SINGLE' ELSE 'GRADED' END;

-- Booster pack (phải có trước box / ETB chứa nó)
INSERT INTO products (set_id, type_id, sku, name, language, cards_per_pack, price, stock)
SELECT s.id, t.id, v.sku, v.name, v.lang, v.cards_per_pack, v.price, v.stock
FROM (VALUES
    ('SV08', 'PKM-SV08-PACK',    'Surging Sparks Booster Pack',        'EN', 10, 125000, 12),
    ('MEW',  'PKM-MEW-PACK',     '151 Booster Pack',                   'EN', 10, 160000, 10),
    ('SV2a', 'PKM-SV2A-PACK-JP', 'Pokémon Card 151 Booster Pack (JP)', 'JP',  7, 210000,  0),
    ('BLB',  'MTG-BLB-PACK',     'Bloomburrow Play Booster',           'EN', 14, 110000, 20)
) AS v(set_code, sku, name, lang, cards_per_pack, price, stock)
JOIN card_sets s ON s.code = v.set_code
JOIN product_types t ON t.code = 'PACK';

-- Box / ETB: contains_sku = pack bên trong (NULL nếu chưa khai báo)
INSERT INTO products (set_id, type_id, contains_product_id, contains_quantity, sku, name, language, price, stock)
SELECT s.id, t.id, inner_pack.id, v.contains_qty, v.sku, v.name, v.lang, v.price, v.stock
FROM (VALUES
    ('SV08', 'BOX', 'PKM-SV08-PACK',    36,   'PKM-SV08-BOX',    'Surging Sparks Booster Box',                       'EN', 4600000, 3),
    ('MEW',  'ETB', 'PKM-MEW-PACK',     9,    'PKM-MEW-ETB',     '151 Elite Trainer Box',                            'EN', 1950000, 2),
    ('PRE',  'ETB', NULL,               NULL, 'PKM-PRE-ETB',     'Prismatic Evolutions Elite Trainer Box',           'EN', 2400000, 2),
    ('SV2a', 'BOX', 'PKM-SV2A-PACK-JP', 20,   'PKM-SV2A-BOX-JP', 'Pokémon Card 151 Booster Box (JP)',                'JP', 3800000, 2),
    ('LOB',  'BOX', NULL,               NULL, 'YGO-LOB25-BOX',   'Legend of Blue Eyes 25th Anniversary Booster Box', 'EN', 1850000, 5),
    ('BLB',  'BOX', 'MTG-BLB-PACK',     36,   'MTG-BLB-BOX',     'Bloomburrow Play Booster Box',                     'EN', 3650000, 3)
) AS v(set_code, type_code, contains_sku, contains_qty, sku, name, lang, price, stock)
JOIN card_sets s ON s.code = v.set_code
JOIN product_types t ON t.code = v.type_code
LEFT JOIN products inner_pack ON inner_pack.sku = v.contains_sku;

-- Phụ kiện
INSERT INTO products (set_id, type_id, sku, name, price, stock)
SELECT s.id, t.id, v.sku, v.name, v.price, v.stock
FROM (VALUES
    ('ACC-SLEEVE-MATTE-100', 'Sleeve nhám 66×91 mm (100 cái)', 120000, 40),
    ('ACC-SLEEVE-GLOSS-100', 'Sleeve bóng 66×91 mm (100 cái)', 110000, 35),
    ('ACC-TOPLOADER-35PT',   'Toploader 35pt (25 cái)',         45000, 60),
    ('ACC-BINDER-4-POCKET',  'Binder 4 ô, chứa 160 thẻ',       220000,  9),
    ('ACC-PLAYMAT-60X35',    'Playmat cao su 60×35 cm',        350000,  7)
) AS v(sku, name, price, stock)
JOIN card_sets s ON s.code = 'ACC'
JOIN product_types t ON t.code = 'ACCESSORY';

-- ---------------------------------------------------------------------
-- 3. LỊCH SỬ KHO: NHẬP HÀNG, TÁCH BOX
-- ---------------------------------------------------------------------

-- Nhập đầu kỳ đúng bằng stock vừa khai báo; giá vốn mẫu = 70% giá bán, làm tròn nghìn.
INSERT INTO inventory_transactions (product_id, type, quantity, unit_cost, note, created_at)
SELECT id, 'PURCHASE'::inv_txn_type, stock, round(price * 0.7, -3), 'Nhập hàng đầu kỳ', '2026-11-20 09:00+07'::timestamptz
FROM products
WHERE stock > 0;

-- Tách 1 box Surging Sparks ra 36 pack bán lẻ
INSERT INTO inventory_transactions (product_id, type, quantity, note, created_at)
SELECT id, 'BREAK_OUT'::inv_txn_type, -1, 'Tách 1 box ra pack lẻ', '2026-12-02 10:00+07'::timestamptz
FROM products WHERE sku = 'PKM-SV08-BOX'
UNION ALL
SELECT contains_product_id, 'BREAK_IN'::inv_txn_type, contains_quantity, 'Tách 1 box ra pack lẻ', '2026-12-02 10:00+07'::timestamptz
FROM products WHERE sku = 'PKM-SV08-BOX';

-- ---------------------------------------------------------------------
-- 4. ĐƠN HÀNG MẪU (khách vãng lai: user_id NULL)
-- ---------------------------------------------------------------------

-- subtotal / total tính lại từ order_items ngay bên dưới
INSERT INTO orders (order_code, status, ship_name, ship_phone, ship_address, subtotal, shipping_fee, total,
                    payment_method, payment_status, paid_at, note, created_at) VALUES
    ('DH0001', 'COMPLETED', 'Nguyễn Minh Anh',  '0900000101', '12 Đường số 3, Phường 5, Quận 3, TP. Hồ Chí Minh',
     0, 30000, 0, 'COD',   'PAID',     '2026-12-04 15:30+07', NULL,                                     '2026-12-01 09:12+07'),
    ('DH0002', 'COMPLETED', 'Hoàng Đức Thịnh',  '0900000102', '45 Ngõ 8, Phường Dịch Vọng, Quận Cầu Giấy, Hà Nội',
     0, 30000, 0, 'BANK',  'PAID',     '2026-12-02 20:05+07', 'Gói pack trong hộp cứng giúp mình.',     '2026-12-02 19:48+07'),
    ('DH0003', 'SHIPPING',  'Bùi Khánh Linh',   '0900000103', '7 Đường số 10, Phường An Phú, TP. Thủ Đức, TP. Hồ Chí Minh',
     0, 30000, 0, 'VNPAY', 'PAID',     '2026-12-09 11:02+07', NULL,                                     '2026-12-09 11:00+07'),
    ('DH0004', 'PAID',      'Ngô Bảo Ngọc',     '0900000104', '88 Đường số 2, Phường Hòa Cường, Quận Hải Châu, Đà Nẵng',
     0, 30000, 0, 'MOMO',  'PAID',     '2026-12-11 21:17+07', NULL,                                     '2026-12-11 21:15+07'),
    ('DH0005', 'PENDING',   'Dương Thành Long', '0900000105', '23 Đường số 5, Phường Tân Định, Quận 1, TP. Hồ Chí Minh',
     0, 30000, 0, 'COD',   'UNPAID',   NULL,                  'Gọi trước khi giao.',                    '2026-12-12 18:40+07'),
    ('DH0006', 'CANCELLED', 'Phan Nhật Minh',   '0900000106', '5 Ngõ 12, Phường Láng Thượng, Quận Đống Đa, Hà Nội',
     0, 30000, 0, 'BANK',  'UNPAID',   NULL,                  'Hủy: quá hạn chuyển khoản.',             '2026-12-05 08:30+07'),
    ('DH0007', 'REFUNDED',  'Vũ Thảo Vy',       '0900000107', '19 Đường số 7, Phường Ninh Kiều, Cần Thơ',
     0, 30000, 0, 'BANK',  'REFUNDED', '2026-12-03 14:10+07', 'Khách đổi ý trong 7 ngày, thẻ còn nguyên.', '2026-12-03 14:00+07'),
    ('DH0008', 'COMPLETED', 'Mai Anh Thư',      '0900000108', '31 Đường số 4, Phường Lê Chân, Hải Phòng',
     0, 30000, 0, 'COD',   'PAID',     '2026-12-08 17:45+07', NULL,                                     '2026-12-06 10:20+07');

-- Tên và giá chụp từ sản phẩm lúc mua
INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity)
SELECT o.id, p.id, p.name, p.price, v.quantity
FROM (VALUES
    ('DH0001', 'PKM-SV08-238-NM',      1),
    ('DH0001', 'ACC-SLEEVE-MATTE-100', 1),
    ('DH0002', 'PKM-SV08-PACK',        6),
    ('DH0003', 'PKM-MEW-199-NM',       1),
    ('DH0003', 'ACC-TOPLOADER-35PT',   2),
    ('DH0004', 'YGO-MRD-138-LP',       1),
    ('DH0004', 'YGO-LOB-119-LP',       2),
    ('DH0005', 'MTG-LTR-246-NM',       1),
    ('DH0005', 'MTG-MH2-267-NM',       4),
    ('DH0006', 'PKM-PRE-161-NM',       1),
    ('DH0007', 'PKM-SV08-239-NM',      1),
    ('DH0008', 'OP-OP01-047-NM',       1),
    ('DH0008', 'PKM-SV2A-BOX-JP',      1)
) AS v(order_code, sku, quantity)
JOIN orders   o ON o.order_code = v.order_code
JOIN products p ON p.sku = v.sku;

UPDATE orders o
SET subtotal = i.amount,
    total    = i.amount + o.shipping_fee
FROM (
    SELECT order_id, SUM(unit_price * quantity) AS amount
    FROM order_items
    GROUP BY order_id
) i
WHERE i.order_id = o.id;

-- Đơn đã chốt thì trừ kho; đơn hoàn tiền trả hàng về kho
INSERT INTO inventory_transactions (product_id, type, quantity, note, created_at)
SELECT oi.product_id, 'SALE'::inv_txn_type, -oi.quantity, 'Đơn ' || o.order_code, o.created_at
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
WHERE o.status IN ('PAID', 'SHIPPING', 'COMPLETED', 'REFUNDED');

INSERT INTO inventory_transactions (product_id, type, quantity, note, created_at)
SELECT oi.product_id, 'RETURN'::inv_txn_type, oi.quantity, 'Hoàn đơn ' || o.order_code, o.created_at + INTERVAL '5 days'
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
WHERE o.status = 'REFUNDED';

-- ---------------------------------------------------------------------
-- 5. TÍNH LẠI TỒN KHO TỪ LỊCH SỬ KHO VÀ ĐƠN ĐANG CHỜ
-- ---------------------------------------------------------------------

UPDATE products p
SET stock = l.quantity
FROM (
    SELECT product_id, SUM(quantity) AS quantity
    FROM inventory_transactions
    GROUP BY product_id
) l
WHERE l.product_id = p.id;

UPDATE products p
SET reserved = r.quantity
FROM (
    SELECT oi.product_id, SUM(oi.quantity) AS quantity
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id
    WHERE o.status = 'PENDING'
    GROUP BY oi.product_id
) r
WHERE r.product_id = p.id;

COMMIT;
