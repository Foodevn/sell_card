"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import { useMessages } from "#i18n";
import { UserIcon } from "@/components/ui/icons";
import { ROUTES } from "@/constants/routes";

// Menu tài khoản trên header khi đã đăng nhập: tên / email, "Đơn của tôi", "Trang quản trị" (nhân viên), "Đăng xuất".
// Nút mở / đóng một danh sách link (disclosure), không dùng role="menu" vì không cần phím mũi tên.
// Đóng khi bấm Escape (trả focus về nút), bấm ra ngoài, focus rời khỏi menu, hoặc chọn một mục.

// Cùng kiểu với nút "Đăng nhập" (components/layout/account-link.tsx) để header không nhảy khi đổi trạng thái.
const triggerClass =
  "flex h-full items-center gap-2 px-3 font-mono text-sm whitespace-nowrap hover:bg-cell focus-visible:-outline-offset-2 sm:px-5";

const itemClass = "flex min-h-11 w-full items-center px-4 text-left text-sm hover:bg-cell focus-visible:-outline-offset-2";

export function AccountMenu({
  fullName,
  email,
  isStaff,
}: {
  fullName: string | null;
  email: string | null;
  /** Nhân viên / quản trị: thêm lối vào trang quản trị (nút riêng trên header bị ẩn ở màn hình nhỏ). */
  isStaff: boolean;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const name = fullName?.trim() || null;
  const t = useMessages();

  // Bấm ra ngoài thì đóng (Safari không focus nút khi bấm, nên không trông được vào blur).
  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  return (
    <div
      ref={containerRef}
      className="relative h-full"
      onBlur={(event) => {
        if (!containerRef.current?.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          buttonRef.current?.focus();
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={name ? t.header.accountOf(name) : t.header.account}
        onClick={() => setOpen((value) => !value)}
        className={triggerClass}
      >
        <UserIcon />
        {/* Như nút "Đăng nhập": từ md ô tìm kiếm nằm cùng hàng nên chỉ hiện icon tới xl. */}
        <span className="hidden max-w-[9rem] truncate sm:inline md:hidden xl:inline">{name ?? t.header.account}</span>
      </button>

      {open && (
        <div
          id={menuId}
          className="absolute top-full right-0 z-40 w-[min(17rem,calc(100vw-2rem))] border border-ink bg-ground shadow-[4px_4px_0_var(--color-ink)] md:-right-px"
        >
          <div className="border-b border-rule px-4 py-3">
            <p className="truncate text-sm font-semibold">{name ?? t.header.yourAccount}</p>
            {email && <p className="truncate font-mono text-xs text-mute">{email}</p>}
          </div>
          <ul>
            <li>
              <Link href={ROUTES.accountOrders} onClick={() => setOpen(false)} className={itemClass}>
                {t.common.myOrders}
              </Link>
            </li>
            <li>
              <Link href={ROUTES.orderLookup} onClick={() => setOpen(false)} className={itemClass}>
                {t.header.trackByCode}
              </Link>
            </li>
            {isStaff && (
              <li>
                <Link href={ROUTES.adminOrders} onClick={() => setOpen(false)} className={itemClass}>
                  {t.header.adminSite}
                </Link>
              </li>
            )}
          </ul>
          {/* Form gửi kiểu thường (không qua router): trang chủ tải lại hoàn toàn sau khi đăng xuất. */}
          <form action={ROUTES.authSignOut} method="post" className="border-t border-rule">
            <button type="submit" className={`${itemClass} font-semibold`}>
              {t.common.signOut}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
