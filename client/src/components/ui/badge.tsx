import type { ReactNode } from "react";

import { cx } from "@shared/lib/format";

// Component UI dùng chung: không biết gì về nghiệp vụ, chỉ nhận props để hiển thị.
// Màu trạng thái theo docs/spec.md: xanh lá còn hàng, đỏ hết hàng, cam pre-order.
// Luôn kèm chữ, không truyền đạt trạng thái chỉ bằng màu.
const TONE_CLASSES = {
  neutral: "border border-rule text-ink",
  ink: "bg-ink text-white",
  success: "bg-stock text-white",
  danger: "bg-sold text-white",
  accent: "bg-accent text-ink",
  slab: "bg-slab text-accent",
} as const;

export type BadgeTone = keyof typeof TONE_CLASSES;

interface BadgeProps {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}

export function Badge({ tone = "neutral", className, children }: BadgeProps) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 px-1.5 py-0.5 font-mono text-xs leading-tight font-semibold whitespace-nowrap",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
