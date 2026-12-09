#!/usr/bin/env bash
# Kiểm tra chống bán vượt tồn kho: 50 khách cùng lúc giữ 1 lá, kho chỉ có 5.
# Cần Supabase local đang chạy (npm run db:start). Chạy: bash scripts/test-oversell.sh
set -euo pipefail

DB_URL="${DB_URL:-postgresql://postgres:postgres@127.0.0.1:54322/postgres}"
N="${N:-50}"
STOCK="${STOCK:-5}"
psql_q() { psql "$DB_URL" -X -q -t -A -v ON_ERROR_STOP=1 "$@"; }

LISTING=$(psql_q -c "
  insert into public.listings (card_id, condition, language, finish, price, stock)
  select id, 'HP', 'CN', 'reverse_holo', 1000, $STOCK from public.cards where slug = 'sv08-076-latios'
  returning id;" | head -1)

cleanup() {
  psql_q -c "delete from public.cart_holds where listing_id = '$LISTING';
             delete from public.listings where id = '$LISTING';
             delete from auth.users where email like 'oversell-%@test.local';" >/dev/null
}
trap cleanup EXIT

psql_q -c "
  insert into auth.users (instance_id, id, aud, role, email, created_at, updated_at)
  select '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated',
         'oversell-' || i || '@test.local', now(), now()
    from generate_series(1, $N) i;" >/dev/null

TMP=$(mktemp)
mapfile -t USERS < <(psql_q -c "select id from auth.users where email like 'oversell-%@test.local'")

for uid in "${USERS[@]}"; do
  (
    psql "$DB_URL" -X -q -t -A -c "
      begin;
      set local role authenticated;
      select set_config('request.jwt.claims', '{\"sub\":\"$uid\",\"role\":\"authenticated\"}', true);
      select public.reserve_item('$LISTING', 1);
      commit;" >/dev/null 2>&1 && echo ok || echo fail
  ) &
done > "$TMP"
wait

OK=$(grep -c '^ok$' "$TMP" || true)
RESERVED=$(psql_q -c "select reserved from public.listings where id = '$LISTING'")
HOLDS=$(psql_q -c "select count(*) from public.cart_holds where listing_id = '$LISTING'")
rm -f "$TMP"

echo "Khách giữ được: $OK / $N   reserved: $RESERVED   hold: $HOLDS   tồn kho: $STOCK"
if [[ "$OK" == "$STOCK" && "$RESERVED" == "$STOCK" && "$HOLDS" == "$STOCK" ]]; then
  echo "PASS: không bán vượt tồn kho"
else
  echo "FAIL"; exit 1
fi
