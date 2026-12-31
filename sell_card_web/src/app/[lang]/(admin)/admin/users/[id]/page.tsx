import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { useAdminMessages } from "#i18n";
import { OrderTable } from "@/components/admin/order-table";
import { UserActions } from "@/components/admin/user-actions";
import { RoleBadge, StatusBadge, UserAvatar } from "@/components/admin/user-badges";
import { ROUTES } from "@/constants/routes";
import { getAdminMessages } from "@/i18n/server";
import { getCurrentProfile } from "@/lib/auth/session";
import { formatPhone } from "@/lib/format";
import { orderService } from "@/services/order.service";
import { userService } from "@/services/user.service";

// Chi tiết một người dùng: thông tin liên hệ, hoạt động mua hàng, ghi chú nội bộ và thao tác quản trị.
// params là dữ liệu lúc request: đọc trong <Suspense>.

export async function generateMetadata({ params }: PageProps<"/[lang]/admin/users/[id]">) {
  const [{ admin }, { id }] = await Promise.all([getAdminMessages(), params]);
  const user = await userService.getUser(id);
  return { title: user ? admin.user.title(user.fullName) : admin.user.notFound };
}

export default function AdminUserPage({ params }: PageProps<"/[lang]/admin/users/[id]">) {
  const { admin } = useAdminMessages();
  return (
    <Suspense fallback={<p className="px-4 py-10 font-mono text-sm text-mute sm:px-6">{admin.users.loading}</p>}>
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
  const [t, orders, viewer] = await Promise.all([
    getAdminMessages(),
    orderService.listOrdersByUser(user.id),
    getCurrentProfile(),
  ]);
  const { user: text, users: usersText } = t.admin;
  const canChangeRole = viewer?.role === "admin" && viewer.id !== user.id;

  return (
    <>
      <nav aria-label={t.common.breadcrumb} className="border-b border-rule px-4 py-3 font-mono text-xs text-mute sm:px-6">
        <ol className="flex flex-wrap items-center gap-x-1.5">
          <li>{t.admin.admin}</li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={ROUTES.adminUsers} className="hover:underline">
              {usersText.title}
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
            <span className="font-mono text-xs text-mute">{text.id(user.id)}</span>
          </p>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="border-rule lg:border-r">
          <InfoList
            title={text.contact}
            rows={[
              ["Email", user.email ?? muted(usersText.noEmail)],
              [t.common.phone, user.phone ? formatPhone(user.phone) : muted(text.noPhone)],
              [usersText.signedUpWith, usersText.signUpMethods[user.signUpMethod]],
              [text.marketing, user.marketingOptIn ? t.admin.yes : t.admin.no],
            ]}
          />
          <InfoList
            title={text.activity}
            rows={[
              [usersText.joined, t.format.date(user.createdAt)],
              [usersText.lastSignIn, user.lastSignInAt ? t.format.date(user.lastSignInAt) : muted(text.neverSignedIn)],
              [text.orderCount, String(user.orderCount)],
              [text.totalSpent, <span key="spent">{t.format.vnd(user.totalSpentVnd)} {muted(text.deliveredOnly)}</span>],
            ]}
          />
          <section aria-labelledby="user-orders-title">
            <h2 id="user-orders-title" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
              {text.orders(orders.length)}
            </h2>
            {orders.length === 0 ? (
              <p className="border-b border-rule px-4 py-4 text-sm text-mute sm:px-6">{text.noOrders}</p>
            ) : (
              <OrderTable orders={orders} showCustomer={false} />
            )}
          </section>
          <section aria-labelledby="user-note-title" className="border-rule max-lg:border-b">
            <h2 id="user-note-title" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
              {text.internalNote}
            </h2>
            <p className="px-4 py-4 text-sm sm:px-6">{user.note ?? muted(text.noNote)}</p>
          </section>
        </div>
        <UserActions user={user} canChangeRole={canChangeRole} />
      </div>
    </>
  );
}
