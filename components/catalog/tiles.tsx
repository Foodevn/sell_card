import Link from 'next/link'
import { cn } from '@/lib/cn'
import { FINISH_SHORT, formatVND } from '@/lib/format'
import type { CardTileData, GradedTileData, ProductTileData } from '@/lib/types'
import { Crosshair } from '@/components/grid/crosshair'
import { SpecLabel } from '@/components/grid/spec-label'
import { CardArt } from './card-art'
import { ConditionBadge, GameDot, StockBadge, Tag } from './badges'

/** Ô thẻ lẻ: ảnh 5:7, tên, set, tình trạng, giá. Giá đậm và lớn nhất. */
export function CardTile({ card, priority }: { card: CardTileData; priority?: boolean }) {
  const soldOut = card.available <= 0
  return (
    <Link href={`/card/${card.slug}`} className="group flex h-full flex-col p-3 hover:bg-paper">
      <CardArt
        src={card.image_url}
        alt={`${card.name} ${card.set_code} ${card.number}`}
        name={card.name}
        meta={`${card.set_code} · ${card.number}`}
        color={card.game_color}
        priority={priority}
        className={cn(
          'transition-transform group-hover:-translate-y-0.5',
          soldOut && 'opacity-50 grayscale',
        )}
      />
      <div className="mt-3 flex flex-1 flex-col gap-1">
        <SpecLabel
          parts={[
            card.set_code,
            card.number,
            card.language !== 'EN' && card.language,
            FINISH_SHORT[card.finish],
          ]}
        />
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{card.name}</h3>
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <div>
            {card.variants > 1 && <span className="block text-[11px] text-muted">từ</span>}
            <span className="text-base font-bold md:text-lg">{formatVND(card.price)}</span>
          </div>
          <ConditionBadge condition={card.condition} />
        </div>
        <StockBadge available={card.available} />
      </div>
    </Link>
  )
}

export function ProductTile({
  product,
  priority,
}: {
  product: ProductTileData
  priority?: boolean
}) {
  return (
    <Link
      href={`/product/${product.slug}`}
      className="group flex h-full flex-col p-3 hover:bg-paper"
    >
      <CardArt
        src={product.image_url}
        alt={product.name}
        name={product.name}
        meta={product.set_code ?? (product.kind === 'sealed' ? 'SEALED' : 'ACCESSORY')}
        color={product.game_color ?? '#111111'}
        ratio="square"
        priority={priority}
        className={cn(product.available <= 0 && 'opacity-50 grayscale')}
      />
      <div className="mt-3 flex flex-1 flex-col gap-1">
        <span className="flex items-center gap-1.5">
          {product.game_color && <GameDot color={product.game_color} />}
          <SpecLabel
            parts={[product.kind === 'sealed' ? 'Nguyên seal' : 'Phụ kiện', product.set_code]}
          />
        </span>
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{product.name}</h3>
        <span className="mt-auto pt-1 text-base font-bold md:text-lg">
          {formatVND(product.price)}
        </span>
        <StockBadge available={product.available} />
      </div>
    </Link>
  )
}

/** Thẻ grade: đặt trong khung ngắm, nhãn kiểu tem hãng chấm. */
export function GradedTile({ item, priority }: { item: GradedTileData; priority?: boolean }) {
  return (
    <Link href={`/graded/${item.id}`} className="group flex h-full flex-col p-4 hover:bg-paper">
      <Crosshair inset={-4} size={12}>
        <div className="border border-ink bg-white p-1.5">
          <div className="mb-1.5 flex items-center justify-between bg-ink px-2 py-1 font-mono text-[10px] text-white">
            <span>{item.grader}</span>
            <span className="text-accent">{Number(item.grade)}</span>
          </div>
          <CardArt
            src={item.front_image_url ?? item.image_url}
            alt={`${item.name} ${item.grader} ${item.grade}`}
            name={item.name}
            meta={`${item.set_code} · ${item.number}`}
            color={item.game_color}
            priority={priority}
          />
        </div>
      </Crosshair>
      <div className="mt-4 flex flex-1 flex-col gap-1">
        <SpecLabel
          parts={[item.set_code, item.number, item.grader, Number(item.grade).toString()]}
        />
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{item.name}</h3>
        <div className="mt-auto flex items-end justify-between pt-1">
          <span className="text-base font-bold md:text-lg">{formatVND(item.price)}</span>
          <Tag>#{item.cert_number}</Tag>
        </div>
        <StockBadge available={1} reserved={item.status === 'reserved'} />
      </div>
    </Link>
  )
}

/** Lưới sản phẩm: điện thoại 2 cột, tablet 3–4, máy tính 4–6. */
export function TileGrid({
  children,
  wide = false,
}: {
  children: React.ReactNode
  wide?: boolean
}) {
  return (
    <div
      className={cn(
        'grid-cells grid-cols-2 sm:grid-cols-3 md:grid-cols-4',
        wide ? 'xl:grid-cols-6' : 'xl:grid-cols-5',
      )}
    >
      {children}
    </div>
  )
}
