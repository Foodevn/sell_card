"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition, type FormEvent } from "react";

import { useAdminMessages } from "#i18n";
import { FormNotice } from "@/components/ui/form-notice";
import { USER_ROLES, type UserRole } from "@/constants/users";
import { useAdminUserActions, type AdminActionResult } from "@/hooks/use-admin-user-actions";
import type { UserDetailDto } from "@/models/dto/user.dto";

// Thao tác trên một người dùng: đổi vai trò, khóa / mở khóa, gửi email đặt lại mật khẩu.
// Khóa tài khoản cần bấm xác nhận lần hai để tránh bấm nhầm.
// Đổi vai trò / khóa thành công thì router.refresh() để trang đọc lại dữ liệu mới từ server.

/**
 * canChangeRole: người đang xem là quản trị và không phải chính người này (server vẫn kiểm lại, đây chỉ để
 * không hiện ô chọn mà bấm Lưu sẽ bị từ chối).
 */
export function UserActions({ user, canChangeRole }: { user: UserDetailDto; canChangeRole: boolean }) {
  const t = useAdminMessages();
  const text = t.admin.user;
  const { roles } = t.admin.users;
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
    run(() => actions.updateRole(user.id, role), text.roleSaved(roles[role]));
  }

  return (
    <section aria-labelledby="user-actions-title" className="flex flex-col">
      <h2 id="user-actions-title" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
        {text.actions}
      </h2>

      {!canChangeRole ? (
        <div className="flex flex-col gap-1 border-b border-rule px-4 py-4 sm:px-6">
          <p className="text-sm font-semibold">{text.roleIs(roles[user.role])}</p>
          <p className="text-xs text-mute">{text.roleLocked}</p>
        </div>
      ) : (
        <form onSubmit={onSaveRole} className="flex flex-col gap-2 border-b border-rule px-4 py-4 sm:px-6">
          <label htmlFor={roleId} className="text-sm font-semibold">
            {t.admin.users.role}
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
                  {roles[option]}
                </option>
              ))}
            </select>
            <button type="submit" disabled={pending || role === user.role} className="btn-secondary min-h-11 px-4 disabled:opacity-50">
              {t.admin.save}
            </button>
          </div>
          <p id={`${roleId}-hint`} className="text-xs text-mute">
            {text.roleHints[role]}
          </p>
        </form>
      )}

      <div className="flex flex-col gap-2 border-b border-rule px-4 py-4 sm:px-6">
        <p className="text-sm font-semibold">{locked ? text.isLocked : text.lock}</p>
        <p className="text-xs text-mute">{locked ? text.unlockHint : text.lockHint}</p>
        {locked ? (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => actions.setLocked(user.id, false), text.unlocked)}
            className="btn-secondary mt-1 min-h-11 w-full disabled:opacity-50"
          >
            {text.unlock}
          </button>
        ) : confirmLock ? (
          <div className="mt-1 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                setConfirmLock(false);
                run(() => actions.setLocked(user.id, true), text.locked);
              }}
              className="min-h-11 bg-sold px-3 font-mono text-sm font-semibold text-white hover:bg-[#9a1d13] disabled:opacity-50"
            >
              {text.confirmLock}
            </button>
            <button type="button" onClick={() => setConfirmLock(false)} className="btn-secondary min-h-11 px-3">
              {text.cancel}
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={pending}
            onClick={() => setConfirmLock(true)}
            className="btn-secondary mt-1 min-h-11 w-full border-sold text-sold disabled:opacity-50"
          >
            {text.lock}
          </button>
        )}
      </div>

      <div className="flex flex-col gap-2 border-b border-rule px-4 py-4 sm:px-6">
        <p className="text-sm font-semibold">{t.common.password}</p>
        <p className="text-xs text-mute">{user.email ? text.resetTo(user.email) : text.resetNoEmail}</p>
        <button
          type="button"
          disabled={pending || !user.email}
          onClick={() => run(() => actions.sendPasswordReset(user.id), text.resetSent, false)}
          className="btn-secondary mt-1 min-h-11 w-full disabled:opacity-50"
        >
          {text.sendReset}
        </button>
      </div>

      <div className="px-4 py-4 sm:px-6">
        <FormNotice message={notice?.message ?? null} tone={notice?.tone} />
      </div>
    </section>
  );
}
