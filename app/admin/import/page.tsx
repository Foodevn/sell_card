import type { Metadata } from 'next'
import { CsvImport } from '@/components/admin/csv-import'
import { PageTitle } from '@/components/admin/ui'

export const metadata: Metadata = { title: 'Nhập CSV' }

export default function ImportPage() {
  return (
    <>
      <PageTitle title="Nhập thẻ bằng CSV" />
      <div className="mb-6 max-w-3xl space-y-2 text-sm text-muted">
        <p>
          Mỗi dòng là một phiên bản bán (lá bài × tình trạng × ngôn ngữ × finish). Set và lá bài
          chưa có sẽ được tạo; phiên bản đã có thì cập nhật giá và tồn kho.
        </p>
        <p>
          Cột bắt buộc: <code>game</code> (pokemon, one-piece, yugioh, mtg), <code>set_code</code>,{' '}
          <code>number</code>, <code>name</code>, <code>condition</code> (NM/LP/MP/HP/DMG),{' '}
          <code>price</code> (đồng), <code>stock</code>. Excel: lưu dưới dạng “CSV UTF-8”.
        </p>
      </div>
      <CsvImport />
    </>
  )
}
