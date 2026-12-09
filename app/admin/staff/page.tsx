import type { Metadata } from 'next'
import { Suspense } from 'react'
import { requireStaff } from '@/lib/auth'
import { formatDate } from '@/lib/format'
import { StaffForm, StaffRowActions } from '@/components/admin/admin-forms'
import { PageTitle, Table } from '@/components/admin/ui'

export const metadata: Metadata = { title: 'Nhân viên' }

async function Staff() {
  const { supabase, user } = await requireStaff({ admin: true })
  const { data, error } = await supabase.rpc('staff_directory')
  if (error) throw error
  return (
    <>
      <div className="mb-6 border border-ink bg-white p-4">
        <StaffForm />
        <p className="mt-2 text-xs text-muted">
          Người được cấp quyền cần đăng ký tài khoản bằng email trước.
        </p>
      </div>
      <Table>
        <thead>
          <tr>
            <th>Email</th>
            <th>Họ tên</th>
            <th>Từ ngày</th>
            <th>Quyền</th>
          </tr>
        </thead>
        <tbody>
          {data.map((s) => (
            <tr key={s.user_id}>
              <td>{s.email}</td>
              <td>{s.full_name ?? '—'}</td>
              <td className="text-xs text-muted">{formatDate(s.created_at)}</td>
              <td>
                <StaffRowActions userId={s.user_id} role={s.role} self={s.user_id === user.id} />
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  )
}

export default function StaffPage() {
  return (
    <>
      <PageTitle title="Phân quyền nhân viên" />
      <p className="mb-4 max-w-2xl text-sm text-muted">
        Nhân viên: xử lý đơn, sửa danh mục và tồn kho. Quản trị: thêm quyền nhân viên, tạo mã giảm
        giá.
      </p>
      <Suspense fallback={<div className="h-64 animate-pulse bg-paper" />}>
        <Staff />
      </Suspense>
    </>
  )
}
