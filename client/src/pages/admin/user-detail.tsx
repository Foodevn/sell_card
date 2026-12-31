import type { ReactNode } from "react";
import { Link, type LoaderFunctionArgs, useLoaderData } from "react-router";

import { API_ROUTES, ROUTES } from "@shared/constants/routes";
import { formatPhone } from "@shared/lib/format";
import type { OrderSummaryDto } from "@shared/models/dto/order.dto";
import type { UserDetailDto } from "@shared/models/dto/user.dto";
import { OrderTable } from "@/components/admin/order-table";
import { UserActions } from "@/components/admin/user-actions";
import { RoleBadge, StatusBadge, UserAvatar } from "@/components/admin/user-badges";
import { useSession } from "@/hooks/use-session";
import { useTitle } from "@/hooks/use-title";
import { useAdminMessages } from "@/i18n/messages";
import { load } from "@/lib/api";

// Chi tiết một người dùng: thông tin liên hệ, hoạt động mua hàng, ghi chú nội bộ và thao tác quản trị.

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

export const loader = ({ request, params }: LoaderFunctionArgs) =>
  load<{ user: UserDetailDto; orders: OrderSummaryDto[] }>(request, API_ROUTES.adminUser(params.id ?? ""));

export function Component() {
  const t = useAdminMessages();
  const { user, orders } = useLoaderData<typeof loader>();
  const { user: viewer } = useSession();
  useTitle(t.admin.user.title(user.fullName));
  const { user: text, users: usersText } = t.admin;
  const canChangeRole = viewer?.role === "admin" && viewer.id !== user.id;

  return (
    <>
      <nav aria-label={t.common.breadcrumb} className="border-b border-rule px-4 py-3 font-mono text-xs text-mute sm:px-6">
        <ol className="flex flex-wrap items-center gap-x-1.5">
          <li>{t.admin.admin}</li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to={ROUTES.adminUsers} className="hover:underline">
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
        <UserActions key={user.id} user={user} canChangeRole={canChangeRole} />
      </div>
    </>
  );
}
