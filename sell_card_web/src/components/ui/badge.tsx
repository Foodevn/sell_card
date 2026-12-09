import type { ReactNode } from "react";

// Component UI dùng chung: không biết gì về nghiệp vụ, chỉ nhận props để hiển thị.
const TONE_CLASSES = {
  neutral: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  success: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  danger: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
} as const;

export type BadgeTone = keyof typeof TONE_CLASSES;

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
}

export function Badge({ tone = "neutral", children }: BadgeProps) {
  return (
    <span className={`rounded px-2 py-0.5 text-xs font-medium ${TONE_CLASSES[tone]}`}>
      {children}
    </span>
  );
}
