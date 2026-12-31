"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition, type FormEvent } from "react";

import { FormNotice } from "@/components/ui/form-notice";
import { USER_ROLE_LABELS, USER_ROLES, type UserRole } from "@/constants/users";
import { useAdminUserActions, type AdminActionResult } from "@/hooks/use-admin-user-actions";
import type { UserDetailDto } from "@/models/dto/user.dto";

// Thao tác trên một người dùng: đổi vai trò, khóa / mở khóa, gửi email đặt lại mật khẩu.
// Khóa tài khoản cần bấm xác nhận lần hai để tránh bấm nhầm.
// Đổi vai trò / khóa thành công thì router.refresh() để trang đọc lại dữ liệu mới từ server.

const ROLE_HINTS: Record<UserRole, string> = {
  customer: "Mua hàng, xem đơn của mình.",
  staff: "Xử lý đơn, quản lý sản phẩm và tồn kho, khóa / mở khóa tài khoản và gửi email đặt lại mật khẩu.",
  admin: "Mọi quyền của nhân viên, thêm quyền đổi vai trò người dùng.",
};

/** Khách và nhân viên đăng nhập ở hai nơi riêng (lib/auth/session.ts). */
const isStaffAccount = (role: UserRole) => role !== "customer";

/**
 * canChangeRole: người đang xem là quản trị và không phải chính người này (server vẫn kiểm lại, đây chỉ để
 * không hiện ô chọn mà bấm Lưu sẽ bị từ chối).
 */
export function UserActions({ user, canChangeRole }: { user: UserDetailDto; canChangeRole: boolean }) {
  const actions = useAdminUserActions();
  const router = useRouter();
  const roleId = useId();
  const [role, setRole] = useState<UserRole>(user.role);
  const [confirmLock, setConfirmLock] = useState(false);
  const [notice, setNotice] = useState<{ message: string; tone: "error" | "success" } | null>(null);
  const [pending, startTransition] = useTransition();
  const locked = user.status === "locked";

  function run(action: () => Promise<AdminActionResult>, success: string, refresh = true) {
    setNotice(null);
    startTransition(async () => {
      const result = await action();
      // Cập nhật sau await phải bọc lại trong startTransition để nút vẫn khóa tới khi trang làm mới xong.
      startTransition(() => {
        setNotice(result.ok ? { message: success, tone: "success" } : { message: result.error, tone: "error" });
        if (result.ok && refresh) router.refresh();
      });
    });
  }

  function onSaveRole(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run(() => actions.updateRole(user.id, role), `Đã đổi vai trò thành ${USER_ROLE_LABELS[role]}.`);
  }

  return (
    <section aria-labelledby="user-actions-title" className="flex flex-col">
      <h2 id="user-actions-title" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
        Thao tác
      </h2>

      {!canChangeRole ? (
        <div className="flex flex-col gap-1 border-b border-rule px-4 py-4 sm:px-6">
          <p className="text-sm font-semibold">Vai trò: {USER_ROLE_LABELS[user.role]}</p>
          <p className="text-xs text-mute">Chỉ quản trị đổi được vai trò, và không tự đổi vai trò của chính mình.</p>
        </div>
      ) : (
        <form onSubmit={onSaveRole} className="flex flex-col gap-2 border-b border-rule px-4 py-4 sm:px-6">
          <label htmlFor={roleId} className="text-sm font-semibold">
            Vai trò
          </label>
          <div className="flex gap-2">
            <select
              id={roleId}
              value={role}
              onChange={(event) => setRole(event.target.value as UserRole)}
              aria-describedby={`${roleId}-hint`}
              className="min-h-11 min-w-0 flex-1 border border-rule bg-cell px-3 text-base"
            >
              {USER_ROLES.map((option) => (
                <option key={option} value={option}>
                  {USER_ROLE_LABELS[option]}
                </option>
              ))}
            </select>
            <button type="submit" disabled={pending || role === user.role} className="btn-secondary min-h-11 px-4 disabled:opacity-50">
              Lưu
            </button>
          </div>
          <p id={`${roleId}-hint`} className="text-xs text-mute">
            {ROLE_HINTS[role]}{" "}
            {isStaffAccount(role) !== isStaffAccount(user.role) &&
              (isStaffAccount(role)
                ? "Tài khoản này sẽ chỉ đăng nhập được ở trang quản trị, không mua hàng bằng tài khoản này được nữa."
                : "Tài khoản này sẽ chỉ đăng nhập được ở cửa hàng.")}
          </p>
        </form>
      )}

      <div className="flex flex-col gap-2 border-b border-rule px-4 py-4 sm:px-6">
        <p className="text-sm font-semibold">{locked ? "Tài khoản đang bị khóa" : "Khóa tài khoản"}</p>
        <p className="text-xs text-mute">
          {locked
            ? "Mở khóa thì người dùng đăng nhập và đặt hàng lại được."
            : "Có hiệu lực ngay: người dùng mất quyền ở mọi trang và không đăng nhập lại được. Đơn cũ vẫn giữ nguyên."}
        </p>
        {locked ? (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => actions.setLocked(user.id, false), "Đã mở khóa tài khoản.")}
            className="btn-secondary mt-1 min-h-11 w-full disabled:opacity-50"
          >
            Mở khóa tài khoản
          </button>
        ) : confirmLock ? (
          <div className="mt-1 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                setConfirmLock(false);
                run(() => actions.setLocked(user.id, true), "Đã khóa tài khoản.");
              }}
              className="min-h-11 bg-sold px-3 font-mono text-sm font-semibold text-white hover:bg-[#9a1d13] disabled:opacity-50"
            >
              Xác nhận khóa
            </button>
            <button type="button" onClick={() => setConfirmLock(false)} className="btn-secondary min-h-11 px-3">
              Hủy
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={pending}
            onClick={() => setConfirmLock(true)}
            className="btn-secondary mt-1 min-h-11 w-full border-sold text-sold disabled:opacity-50"
          >
            Khóa tài khoản
          </button>
        )}
      </div>

      <div className="flex flex-col gap-2 border-b border-rule px-4 py-4 sm:px-6">
        <p className="text-sm font-semibold">Mật khẩu</p>
        <p className="text-xs text-mute">
          {user.email ? `Gửi link đặt lại mật khẩu tới ${user.email}.` : "Tài khoản chưa có email, khách đăng nhập bằng mã OTP."}
        </p>
        <button
          type="button"
          disabled={pending || !user.email}
          onClick={() => run(() => actions.sendPasswordReset(user.id), "Đã gửi email đặt lại mật khẩu.", false)}
          className="btn-secondary mt-1 min-h-11 w-full disabled:opacity-50"
        >
          Gửi email đặt lại mật khẩu
        </button>
      </div>

      <div className="px-4 py-4 sm:px-6">
        <FormNotice message={notice?.message ?? null} tone={notice?.tone} />
      </div>
    </section>
  );
}
