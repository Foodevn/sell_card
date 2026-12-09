import Link from 'next/link'
import { formatVND } from '@/lib/format'
import type { CartLine } from '@/lib/cart'
import { CardArt } from '@/components/catalog/card-art'
import { ConditionBadge } from '@/components/catalog/badges'
import { SpecLabel } from '@/components/grid/spec-label'
import { CartLineControls } from './cart-line-controls'

export function CartLines({ lines, editable = true }: { lines: CartLine[]; editable?: boolean }) {
  return (
    <ul className="divide-y divide-grid border-y border-ink">
      {lines.map((l) => (
        <li key={l.holdId} className="flex gap-4 py-4">
          <Link href={l.href} className="w-16 shrink-0 sm:w-20">
            <CardArt
              src={l.imageUrl}
              alt={l.name}
              name={l.name}
              color={l.color}
              ratio={l.kind === 'sealed' || l.kind === 'accessory' ? 'square' : 'card'}
              sizes="80px"
            />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link href={l.href} className="line-clamp-2 font-semibold hover:underline">
                  {l.name}
                </Link>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                  {l.condition && <ConditionBadge condition={l.condition} />}
                  <SpecLabel parts={l.meta} />
                </div>
              </div>
              <div className="shrink-0 text-right font-bold">{formatVND(l.unitPrice * l.qty)}</div>
            </div>
            {!l.available && (
              <p className="text-sm text-danger">Sản phẩm không còn bán, vui lòng xóa khỏi giỏ.</p>
            )}
            <div className="mt-auto flex items-center justify-between gap-3 pt-2">
              <span className="text-xs text-muted">
                {l.qty > 1 ? `${formatVND(l.unitPrice)} × ${l.qty}` : ''}
              </span>
              {editable ? (
                <CartLineControls
                  holdId={l.holdId}
                  qty={l.qty}
                  maxQty={l.maxQty}
                  graded={l.kind === 'graded'}
                />
              ) : (
                <span className="font-mono text-sm">× {l.qty}</span>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}
