import { FINISH_SHORT } from '@/lib/format'
import { ListingEditCells, type ListingRowData } from './listing-row'
import { Table } from './ui'

export type EditorListing = ListingRowData & {
  condition: string | null
  language: string
  finish: keyof typeof FINISH_SHORT | null
  first_edition: boolean
  sku: string | null
}

export function ListingsEditor({ listings }: { listings: EditorListing[] }) {
  if (listings.length === 0)
    return <p className="text-sm text-muted">Chưa có phiên bản nào để bán.</p>
  return (
    <Table>
      <thead>
        <tr>
          <th>Phiên bản</th>
          <th>Giá (₫)</th>
          <th>Giá gốc</th>
          <th>Tồn</th>
          <th>Giữ</th>
          <th>Max</th>
          <th>Trạng thái</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {listings.map((l) => (
          <tr key={l.id}>
            <td className="whitespace-nowrap font-mono text-xs">
              {[
                l.condition,
                l.language,
                l.finish && l.finish !== 'normal' && FINISH_SHORT[l.finish],
                l.first_edition && '1st',
              ]
                .filter(Boolean)
                .join(' · ')}
              {l.sku && <div className="text-muted">{l.sku}</div>}
            </td>
            <ListingEditCells listing={l} formId={`l-${l.id}`} />
          </tr>
        ))}
      </tbody>
    </Table>
  )
}
