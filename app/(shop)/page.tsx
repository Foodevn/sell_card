import Link from 'next/link'
import { browseCards, browseGraded, browseProducts, getGames } from '@/lib/catalog'
import { formatVND } from '@/lib/format'
import { CardArt } from '@/components/catalog/card-art'
import { ConditionBadge, GameDot } from '@/components/catalog/badges'
import { CardTile, GradedTile, ProductTile, TileGrid } from '@/components/catalog/tiles'
import { CornerMarks, Crosshair } from '@/components/grid/crosshair'
import { SectionHeading, SpecLabel } from '@/components/grid/spec-label'
import { buttonClass } from '@/components/ui/button'

// Trang chủ dùng toàn dữ liệu công khai đã cache nên được prerender thành trang tĩnh.
export default async function HomePage() {
  const [games, featured, fresh, graded, sealed] = await Promise.all([
    getGames(),
    browseCards({ sort: 'price_desc', in_stock: true, limit: 1 }),
    browseCards({ sort: 'newest', in_stock: true, limit: 10 }),
    browseGraded({ sort: 'grade_desc', limit: 4 }),
    browseProducts({ kind: 'sealed', in_stock: true, limit: 4 }),
  ])
  const hero = featured.items[0]

  return (
    <div className="bg-grid" data-grid="strong">
      <div className="mx-auto max-w-[1400px] px-4 py-8 md:py-12">
        {/* Bento */}
        <section className="grid-cells grid-cols-1 md:grid-cols-6 md:grid-rows-[auto_auto]">
          <div className="relative p-6 md:col-span-4 md:p-10">
            <CornerMarks />
            <SpecLabel parts={['TCG SHOP', 'VN', 'EST. 2026']} />
            <h1 className="mt-4 font-display text-[clamp(2.4rem,7vw,5.5rem)] uppercase leading-[0.9] tracking-tight">
              Collect.
              <br />
              Play. <span className="text-accent">Trade.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base text-ink/80 md:text-lg">
              Thẻ lẻ, hàng nguyên seal, thẻ đã chấm điểm và phụ kiện cho Pokémon, One Piece,
              Yu-Gi-Oh! và Magic. Ảnh chụp thật từng lá, giá theo từng tình trạng, đóng gói bảo vệ.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              <Link href="/search?stock=1" className={buttonClass('primary', 'lg')}>
                Xem hàng đang có
              </Link>
              <Link href="/graded" className={buttonClass('outline', 'lg')}>
                Thẻ đã grade
              </Link>
            </div>
          </div>

          {hero && (
            <Link
              href={`/card/${hero.slug}`}
              className="group flex flex-col items-center justify-center gap-4 p-8 md:col-span-2 md:row-span-2"
            >
              <SpecLabel parts={['Featured', hero.set_code, hero.number]} className="self-start" />
              <Crosshair
                className="w-full max-w-[260px]"
                color="var(--color-accent)"
                size={18}
                inset={-10}
              >
                <CardArt
                  src={hero.image_url}
                  alt={hero.name}
                  name={hero.name}
                  meta={`${hero.set_code} · ${hero.number}`}
                  color={hero.game_color}
                  priority
                  sizes="260px"
                  className="transition-transform group-hover:scale-[1.02]"
                />
              </Crosshair>
              <div className="w-full">
                <p className="font-semibold">{hero.name}</p>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-xl font-bold">{formatVND(hero.price)}</span>
                  <ConditionBadge condition={hero.condition} />
                </div>
              </div>
            </Link>
          )}

          {games.map((g) => (
            <Link
              key={g.slug}
              href={`/${g.slug}`}
              className="group flex min-h-28 flex-col justify-between p-4 hover:bg-ink hover:text-white md:col-span-1"
            >
              <GameDot color={g.color} className="size-3" />
              <span className="text-sm font-semibold leading-tight">{g.name}</span>
            </Link>
          ))}
        </section>

        {/* Dải game chạy ngang */}
        <div
          className="my-8 overflow-hidden border-y border-ink bg-ink py-2 text-white"
          aria-hidden
        >
          <div className="animate-marquee flex w-max gap-10 whitespace-nowrap font-display text-sm uppercase">
            {[...games, ...games, ...games, ...games].map((g, i) => (
              <span key={i} className="flex items-center gap-3">
                <GameDot color={g.color} /> {g.name}
              </span>
            ))}
          </div>
        </div>

        <section className="mt-10">
          <SectionHeading
            index="01"
            title="Hàng mới về"
            action={
              <Link href="/search?stock=1" className="text-sm underline underline-offset-2">
                Xem tất cả
              </Link>
            }
          />
          <TileGrid>
            {fresh.items.map((c, i) => (
              <CardTile key={c.id} card={c} priority={i < 4} />
            ))}
          </TileGrid>
        </section>

        {graded.items.length > 0 && (
          <section className="mt-14">
            <SectionHeading
              index="02"
              title="Thẻ đã chấm điểm"
              action={
                <Link href="/graded" className="text-sm underline underline-offset-2">
                  Xem tất cả
                </Link>
              }
            />
            <div className="grid-cells grid-cols-2 md:grid-cols-4">
              {graded.items.map((g) => (
                <GradedTile key={g.id} item={g} />
              ))}
            </div>
          </section>
        )}

        {sealed.items.length > 0 && (
          <section className="mt-14">
            <SectionHeading
              index="03"
              title="Hàng nguyên seal"
              action={
                <Link href="/sealed" className="text-sm underline underline-offset-2">
                  Xem tất cả
                </Link>
              }
            />
            <div className="grid-cells grid-cols-2 md:grid-cols-4">
              {sealed.items.map((p) => (
                <ProductTile key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        <section className="mt-14 grid-cells grid-cols-1 md:grid-cols-3">
          {[
            ['01', 'Ảnh chụp thật', 'Thẻ giá trị cao được chụp hai mặt, đúng lá bạn nhận.'],
            ['02', 'Đóng gói bảo vệ', 'Sleeve, toploader, hộp cứng; bảo hiểm cho đơn giá trị cao.'],
            ['03', 'Chính hãng', 'Nguồn nhập rõ ràng, đổi trả trong 7 ngày nếu sai mô tả.'],
          ].map(([n, t, d]) => (
            <div key={n} className="p-6">
              <span className="font-mono text-xs text-muted">{n} /</span>
              <p className="mt-2 font-semibold">{t}</p>
              <p className="mt-1 text-sm text-muted">{d}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  )
}
