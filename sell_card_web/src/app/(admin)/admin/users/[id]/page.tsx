import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { OrderTable } from "@/components/admin/order-table";
import { UserActions } from "@/components/admin/user-actions";
import { RoleBadge, StatusBadge, UserAvatar } from "@/components/admin/user-badges";
import { ROUTES } from "@/constants/routes";
import { SIGN_UP_METHOD_LABELS } from "@/constants/users";
import { getCurrentProfile } from "@/lib/auth/session";
import { formatDate, formatPhone, formatVnd } from "@/lib/format";
import { orderService } from "@/services/order.service";
import { userService } from "@/services/user.service";

// Chi tiết một người dùng: thông tin liên hệ, hoạt động mua hàng, ghi chú nội bộ và thao tác quản trị.
// params là dữ liệu lúc request: đọc trong <Suspense>.

export async function generateMetadata({ params }: PageProps<"/admin/users/[id]">) {
  const { id } = await params;
  const user = await userService.getUser(id);
  return { title: user ? `${user.fullName} · Người dùng` : "Không tìm thấy người dùng" };
}

export default function AdminUserPage({ params }: PageProps<"/admin/users/[id]">) {
  return (
    <Suspense fallback={<p className="px-4 py-10 font-mono text-sm text-mute sm:px-6">Đang tải người dùng…</p>}>
      {params.then(({ id }) => (
        <UserDetail id={id} />
      ))}
    </Suspense>
  );
}

function InfoList({ title, rows }: { title: string; rows: Array<[string, ReactNode]> }) {
  return (
    <section aria-label={title}>
      <h2 className="border-b border-rule px-4 py-3 font-semibold sm:px-6">{title}</h2>
      <dl className="grid grid-cols-[minmax(0,11rem)_minmax(0,1fr)] text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="border-b border-rule px-4 py-3 text-mute sm:px-6">{label}</dt>
            <dd className="border-b border-rule px-4 py-3 font-mono break-words sm:px-6">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const muted = (text: string) => <span className="font-sans text-mute">{text}</span>;

async function UserDetail({ id }: { id: string }) {
  const user = await userService.getUser(id);
  if (!user) notFound();
  const [orders, viewer] = await Promise.all([orderService.listOrdersByUser(user.id), getCurrentProfile()]);
  const canChangeRole = viewer?.role === "admin" && viewer.id !== user.id;

  return (
    <>
      <nav aria-label="Đường dẫn" className="border-b border-rule px-4 py-3 font-mono text-xs text-mute sm:px-6">
        <ol className="flex flex-wrap items-center gap-x-1.5">
          <li>Quản trị</li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={ROUTES.adminUsers} className="hover:underline">
              Người dùng
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">
            {user.fullName}
          </li>
        </ol>
      </nav>

      <div className="flex flex-wrap items-center gap-4 border-b border-rule px-4 py-5 sm:px-6">
        <UserAvatar fullName={user.fullName} size="lg" />
        <div className="min-w-0">
          <h1 className="text-2xl leading-tight font-bold break-words">{user.fullName}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-2">
            <RoleBadge role={user.role} />
            <StatusBadge status={user.status} />
            <span className="font-mono text-xs text-mute">Mã {user.id}</span>
          </p>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="border-rule lg:border-r">
          <InfoList
            title="Liên hệ"
            rows={[
              ["Email", user.email ?? muted("Chưa có email")],
              ["Số điện thoại", user.phone ? formatPhone(user.phone) : muted("Chưa có số điện thoại")],
              ["Đăng ký bằng", SIGN_UP_METHOD_LABELS[user.signUpMethod]],
              ["Nhận email mở bán", user.marketingOptIn ? "Có" : "Không"],
            ]}
          />
          <InfoList
            title="Hoạt động"
            rows={[
              ["Tham gia", formatDate(user.createdAt)],
              ["Đăng nhập gần nhất", user.lastSignInAt ? formatDate(user.lastSignInAt) : muted("Chưa đăng nhập lần nào")],
              ["Số đơn", String(user.orderCount)],
              ["Tổng đã chi", <span key="spent">{formatVnd(user.totalSpentVnd)} {muted("(đơn đã giao)")}</span>],
            ]}
          />
          <section aria-labelledby="user-orders-title">
            <h2 id="user-orders-title" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
              Đơn hàng ({orders.length})
            </h2>
            {orders.length === 0 ? (
              <p className="border-b border-rule px-4 py-4 text-sm text-mute sm:px-6">Chưa có đơn nào.</p>
            ) : (
              <OrderTable orders={orders} showCustomer={false} />
            )}
          </section>
          <section aria-labelledby="user-note-title" className="border-rule max-lg:border-b">
            <h2 id="user-note-title" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
              Ghi chú nội bộ
            </h2>
            <p className="px-4 py-4 text-sm sm:px-6">{user.note ?? muted("Chưa có ghi chú.")}</p>
          </section>
        </div>
        <UserActions user={user} canChangeRole={canChangeRole} />
      </div>
    </>
  );
}
