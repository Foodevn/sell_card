import Link from 'next/link'
import { cn } from '@/lib/cn'
import {
  CONDITION_LABEL,
  CONDITIONS,
  FINISH_LABEL,
  FINISHES,
  formatVND,
  GRADERS,
  LANGUAGE_LABEL,
  LANGUAGES,
} from '@/lib/format'
import {
  hrefWith,
  isActive,
  paramList,
  paramOne,
  toggleHref,
  type SearchParams,
} from '@/lib/search-params'
import type { Facets } from '@/lib/types'

type Props = { pathname: string; sp: SearchParams }

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-b border-grid py-4 first:pt-0">
      <legend className="mb-2 font-mono text-[11px] uppercase tracking-wider text-muted">
        {title}
      </legend>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </fieldset>
  )
}

function Option({
  href,
  active,
  children,
}: {
  href: string
  active: boolean
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-pressed={active}
      className={cn(
        'inline-flex min-h-9 items-center border px-2.5 text-sm transition-colors',
        active ? 'border-ink bg-ink text-white' : 'border-grid bg-white hover:border-ink',
      )}
    >
      {children}
    </Link>
  )
}

function PriceForm({ pathname, sp }: Props) {
  // Form GET giữ các bộ lọc khác bằng input ẩn.
  const hidden = Object.entries(sp).flatMap(([k, v]) =>
    ['min', 'max', 'page'].includes(k)
      ? []
      : paramList(v).map((val, i) => <input key={`${k}${i}`} type="hidden" name={k} value={val} />),
  )
  return (
    <form action={pathname} className="flex w-full items-center gap-2">
      {hidden}
      <input
        name="min"
        inputMode="numeric"
        placeholder="Từ"
        defaultValue={paramOne(sp.min)}
        aria-label="Giá từ"
        className="h-9 w-full min-w-0 border border-grid bg-white px-2 text-sm"
      />
      <span className="text-muted">–</span>
      <input
        name="max"
        inputMode="numeric"
        placeholder="Đến"
        defaultValue={paramOne(sp.max)}
        aria-label="Giá đến"
        className="h-9 w-full min-w-0 border border-grid bg-white px-2 text-sm"
      />
      <button className="h-9 shrink-0 border border-ink bg-ink px-3 text-sm text-white">Lọc</button>
    </form>
  )
}

function StockToggle({ pathname, sp }: Props) {
  const on = paramOne(sp.stock) === '1'
  return (
    <Option href={hrefWith(pathname, sp, { stock: on ? null : '1' })} active={on}>
      Chỉ hiện hàng còn
    </Option>
  )
}

/** Bộ lọc thẻ lẻ. */
export function CardFilterPanel({
  pathname,
  sp,
  facets,
  setLinks,
}: Props & { facets: Facets; setLinks?: { href: string; label: string; active: boolean }[] }) {
  return (
    <div>
      <Group title="Tồn kho">
        <StockToggle pathname={pathname} sp={sp} />
      </Group>
      {setLinks && setLinks.length > 0 && (
        <Group title="Set">
          {setLinks.map((s) => (
            <Option key={s.href} href={s.href} active={s.active}>
              {s.label}
            </Option>
          ))}
        </Group>
      )}
      <Group title="Tình trạng">
        {CONDITIONS.map((c) => (
          <Option
            key={c}
            href={toggleHref(pathname, sp, 'cond', c)}
            active={isActive(sp, 'cond', c)}
          >
            <span title={CONDITION_LABEL[c]}>{c}</span>
          </Option>
        ))}
      </Group>
      <Group title="Ngôn ngữ">
        {LANGUAGES.map((l) => (
          <Option
            key={l}
            href={toggleHref(pathname, sp, 'lang', l)}
            active={isActive(sp, 'lang', l)}
          >
            <span title={LANGUAGE_LABEL[l]}>{l}</span>
          </Option>
        ))}
      </Group>
      <Group title="Finish">
        {FINISHES.map((f) => (
          <Option
            key={f}
            href={toggleHref(pathname, sp, 'finish', f)}
            active={isActive(sp, 'finish', f)}
          >
            {FINISH_LABEL[f]}
          </Option>
        ))}
      </Group>
      {facets.rarities.length > 0 && (
        <Group title="Độ hiếm">
          {facets.rarities.map((r) => (
            <Option
              key={r}
              href={toggleHref(pathname, sp, 'rarity', r)}
              active={isActive(sp, 'rarity', r)}
            >
              {r}
            </Option>
          ))}
        </Group>
      )}
      <Group title={facets.max_price ? `Giá (tối đa ${formatVND(facets.max_price)})` : 'Giá'}>
        <PriceForm pathname={pathname} sp={sp} />
      </Group>
    </div>
  )
}

export function ProductFilterPanel({
  pathname,
  sp,
  games,
}: Props & { games?: { slug: string; name: string }[] }) {
  return (
    <div>
      <Group title="Tồn kho">
        <StockToggle pathname={pathname} sp={sp} />
      </Group>
      {games && games.length > 0 && (
        <Group title="Game">
          {games.map((g) => (
            <Option
              key={g.slug}
              href={hrefWith(pathname, sp, { game: isActive(sp, 'game', g.slug) ? null : g.slug })}
              active={isActive(sp, 'game', g.slug)}
            >
              {g.name}
            </Option>
          ))}
        </Group>
      )}
      <Group title="Ngôn ngữ">
        {LANGUAGES.map((l) => (
          <Option
            key={l}
            href={toggleHref(pathname, sp, 'lang', l)}
            active={isActive(sp, 'lang', l)}
          >
            {l}
          </Option>
        ))}
      </Group>
      <Group title="Giá">
        <PriceForm pathname={pathname} sp={sp} />
      </Group>
    </div>
  )
}

export function GradedFilterPanel({
  pathname,
  sp,
  games,
}: Props & { games: { slug: string; name: string }[] }) {
  return (
    <div>
      <Group title="Game">
        {games.map((g) => (
          <Option
            key={g.slug}
            href={hrefWith(pathname, sp, { game: isActive(sp, 'game', g.slug) ? null : g.slug })}
            active={isActive(sp, 'game', g.slug)}
          >
            {g.name}
          </Option>
        ))}
      </Group>
      <Group title="Hãng chấm">
        {GRADERS.map((g) => (
          <Option
            key={g}
            href={toggleHref(pathname, sp, 'grader', g)}
            active={isActive(sp, 'grader', g)}
          >
            {g}
          </Option>
        ))}
      </Group>
      <Group title="Điểm tối thiểu">
        {['10', '9', '8'].map((g) => (
          <Option
            key={g}
            href={hrefWith(pathname, sp, { grade: isActive(sp, 'grade', g) ? null : g })}
            active={isActive(sp, 'grade', g)}
          >
            {g}+
          </Option>
        ))}
      </Group>
    </div>
  )
}

const CHIP_LABELS: Record<string, (v: string) => string> = {
  cond: (v) => v,
  lang: (v) => v,
  finish: (v) => FINISH_LABEL[v as keyof typeof FINISH_LABEL] ?? v,
  rarity: (v) => v,
  grader: (v) => v,
  grade: (v) => `${v}+`,
  game: (v) => v,
  stock: () => 'Còn hàng',
  min: (v) => `Từ ${formatVND(Number(v))}`,
  max: (v) => `Đến ${formatVND(Number(v))}`,
}

/** Bộ lọc đang chọn hiện thành chip có nút X. */
export function ActiveFilterChips({ pathname, sp }: Props) {
  const chips = Object.keys(CHIP_LABELS).flatMap((key) =>
    paramList(sp[key]).map((value) => {
      const rest = paramList(sp[key]).filter((v) => v !== value)
      return {
        key: `${key}:${value}`,
        label: CHIP_LABELS[key](value),
        href: hrefWith(pathname, sp, { [key]: rest.length ? rest : null }),
      }
    }),
  )
  if (chips.length === 0) return null
  const clearAll = hrefWith(pathname, { q: sp.q, sort: sp.sort }, {})
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {chips.map((c) => (
        <Link
          key={c.key}
          href={c.href}
          scroll={false}
          className="inline-flex h-8 items-center gap-1.5 border border-ink bg-white pl-2.5 pr-1.5 text-sm hover:bg-ink hover:text-white"
          aria-label={`Bỏ lọc ${c.label}`}
        >
          {c.label}
          <span aria-hidden className="font-mono text-xs">
            ✕
          </span>
        </Link>
      ))}
      <Link
        href={clearAll}
        scroll={false}
        className="ml-1 text-sm text-muted underline underline-offset-2 hover:text-ink"
      >
        Xóa tất cả
      </Link>
    </div>
  )
}
