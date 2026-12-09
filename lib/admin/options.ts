import 'server-only'

import { createClient } from '@/lib/supabase/server'

/** Danh sách game và set cho các ô chọn trong form quản trị. */
export async function catalogOptions() {
  const supabase = await createClient()
  const [{ data: games }, { data: sets }] = await Promise.all([
    supabase.from('games').select('id, name').order('sort_order'),
    supabase
      .from('sets')
      .select('id, code, name, games(name)')
      .order('release_date', { ascending: false, nullsFirst: false }),
  ])
  return {
    games: (games ?? []).map((g) => ({ id: g.id, label: g.name })),
    sets: (sets ?? []).map((s) => ({
      id: s.id,
      label: `${s.code} · ${s.name} (${s.games?.name ?? ''})`,
    })),
  }
}
