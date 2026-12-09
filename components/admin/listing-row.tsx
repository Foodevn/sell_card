'use client'

import { useActionState } from 'react'
import { updateListing } from '@/lib/actions/admin'
import { cn } from '@/lib/cn'

export type ListingRowData = {
  id: string
  price: number
  compare_at_price: number | null
  stock: number
  reserved: number
  status: 'draft' | 'active' | 'archived'
  max_per_customer: number | null
}

const cell =
  'h-8 w-full border border-grid bg-white px-2 text-sm tabular-nums focus:border-ink focus:outline-none'

/** Một dòng tồn kho: sửa giá, số lượng, trạng thái rồi lưu ngay. */
export function ListingEditCells({ listing, formId }: { listing: ListingRowData; formId: string }) {
  const [state, action, pending] = useActionState(updateListing.bind(null, listing.id), null)
  return (
    <>
      <td className="min-w-28">
        <form id={formId} action={action} />
        <input
          form={formId}
          name="price"
          type="number"
          min={0}
          step={1000}
          defaultValue={listing.price}
          className={cell}
          aria-label="Giá"
        />
      </td>
      <td className="min-w-28">
        <input
          form={formId}
          name="compare_at_price"
          type="number"
          min={0}
          step={1000}
          defaultValue={listing.compare_at_price ?? ''}
          className={cell}
          aria-label="Giá gốc"
        />
      </td>
      <td className="min-w-20">
        <input
          form={formId}
          name="stock"
          type="number"
          min={listing.reserved}
          defaultValue={listing.stock}
          className={cell}
          aria-label="Tồn kho"
        />
      </td>
      <td className="text-center font-mono text-xs text-muted">{listing.reserved || ''}</td>
      <td className="min-w-16">
        <input
          form={formId}
          name="max_per_customer"
          type="number"
          min={1}
          defaultValue={listing.max_per_customer ?? ''}
          className={cell}
          aria-label="Giới hạn mỗi khách"
        />
      </td>
      <td>
        <select
          form={formId}
          name="status"
          defaultValue={listing.status}
          className={cell}
          aria-label="Trạng thái"
        >
          <option value="active">Đang bán</option>
          <option value="draft">Nháp</option>
          <option value="archived">Ngừng bán</option>
        </select>
      </td>
      <td className="whitespace-nowrap">
        <button
          form={formId}
          disabled={pending}
          className="h-8 border border-ink px-3 text-xs font-semibold hover:bg-ink hover:text-white disabled:opacity-50"
        >
          {pending ? '…' : 'Lưu'}
        </button>
        {state && (
          <span className={cn('ml-2 text-xs', state.ok ? 'text-ok' : 'text-danger')} role="status">
            {state.message}
          </span>
        )}
      </td>
    </>
  )
}
