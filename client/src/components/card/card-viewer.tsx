import { useRef, useState, type PointerEvent } from "react";

import { cx } from "@shared/lib/format";
import { CardArt, type CardArtSource } from "@/components/card/card-art";
import { useMessages } from "@/i18n/messages";

// Ảnh lớn trong khung ngắm: hiệu ứng holo + nghiêng nhẹ theo con trỏ, nút phóng to,
// và chọn mặt trước / mặt sau với thẻ đã chấm điểm (docs/spec.md, "Thẻ đã grade: ảnh thật hai mặt").

const MAX_TILT_DEG = 8;

function onTiltMove(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType === "touch") return;
  const element = event.currentTarget;
  const rect = element.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;
  element.style.setProperty("--mx", `${x * 100}%`);
  element.style.setProperty("--my", `${y * 100}%`);
  element.dataset.holoActive = "";
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    element.style.transform = `perspective(900px) rotateY(${(x - 0.5) * MAX_TILT_DEG * 2}deg) rotateX(${(0.5 - y) * MAX_TILT_DEG * 2}deg)`;
  }
}

function onTiltLeave(event: PointerEvent<HTMLDivElement>) {
  delete event.currentTarget.dataset.holoActive;
  event.currentTarget.style.transform = "";
}

export function CardViewer({ card }: { card: CardArtSource }) {
  const t = useMessages();
  const [side, setSide] = useState<"front" | "back">("front");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const hasBack = card.productType === "graded";

  return (
    <div className="flex flex-col">
      <div className="viewfinder grid place-items-center px-6 py-10 sm:px-12 sm:py-14">
        <button
          type="button"
          onClick={() => dialogRef.current?.showModal()}
          className="group relative w-[min(19rem,72vw)] cursor-zoom-in text-left focus-visible:outline-offset-8"
          aria-label={t.card.enlarge}
        >
          <div
            onPointerMove={onTiltMove}
            onPointerLeave={onTiltLeave}
            className="transition-transform duration-200 ease-out will-change-transform"
          >
            <CardArt card={card} side={side} priority sizes="(min-width: 1024px) 320px, 72vw" />
          </div>
        </button>
        <p className="mt-6 font-mono text-xs text-mute">{t.card.enlargeHint}</p>
      </div>

      {hasBack && (
        <div role="group" aria-label={t.card.chooseSide} className="grid grid-cols-2 border-t border-rule">
          {(["front", "back"] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={side === value}
              onClick={() => setSide(value)}
              className={cx(
                "flex min-h-12 items-center justify-center gap-2 font-mono text-sm first:border-r first:border-rule",
                side === value ? "bg-ink text-white" : "hover:bg-cell",
              )}
            >
              {value === "front" ? t.card.front : t.card.back}
            </button>
          ))}
        </div>
      )}

      <dialog
        ref={dialogRef}
        aria-label={t.card.enlarged(card.name)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto max-h-[94dvh] w-[min(34rem,94vw)] overflow-auto overscroll-contain border-2 border-ink bg-ground p-0 backdrop:bg-black/70"
      >
        <div className="flex items-center justify-between border-b border-rule px-4 py-2">
          <p className="font-mono text-sm">{side === "front" ? t.card.frontOf(card.name) : t.card.backOf(card.name)}</p>
          <form method="dialog">
            <button type="submit" className="btn-secondary min-h-11 px-4">
              {t.card.close}
            </button>
          </form>
        </div>
        <div className="viewfinder p-6 sm:p-10">
          <CardArt card={card} side={side} sizes="(min-width: 640px) 480px, 90vw" />
        </div>
      </dialog>
    </div>
  );
}
