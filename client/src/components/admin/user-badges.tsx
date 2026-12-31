import type { UserRole, UserStatus } from "@shared/constants/users";
import { cx } from "@shared/lib/format";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { useAdminMessages } from "@/i18n/messages";

// Nhãn vai trò, trạng thái và ảnh đại diện chữ cái của người dùng. Luôn có chữ, không chỉ dựa vào màu.

const ROLE_TONES: Record<UserRole, BadgeTone> = {
  customer: "neutral",
  staff: "slab",
  admin: "ink",
};

const STATUS_TONES: Record<UserStatus, BadgeTone> = {
  active: "success",
  unverified: "neutral",
  locked: "danger",
};

export function RoleBadge({ role }: { role: UserRole }) {
  const { admin } = useAdminMessages();
  return <Badge tone={ROLE_TONES[role]}>{admin.users.roles[role]}</Badge>;
}

export function StatusBadge({ status }: { status: UserStatus }) {
  const { admin } = useAdminMessages();
  return <Badge tone={STATUS_TONES[status]}>{admin.users.statuses[status]}</Badge>;
}

/** Chữ cái đầu của hai chữ cuối trong tên: "Nguyễn Minh Anh" -> "MA". */
function initials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((word) => word[0]?.toLocaleUpperCase("vi"))
    .join("");
}

export function UserAvatar({ fullName, size = "md" }: { fullName: string; size?: "md" | "lg" }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "grid flex-none place-items-center border border-ink bg-cell font-mono font-semibold",
        size === "lg" ? "size-16 text-xl" : "size-9 text-xs",
      )}
    >
      {initials(fullName)}
    </span>
  );
}
