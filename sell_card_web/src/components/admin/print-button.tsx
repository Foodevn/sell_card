"use client";

/** Nút in trang hiện tại (phiếu đóng gói). Ẩn khi in. */
export function PrintButton({ label = "In phiếu" }: { label?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="btn-primary print:hidden">
      {label}
    </button>
  );
}
