import type { CSSProperties } from "react";

import { typeName } from "@shared/lib/card";
import { cx } from "@shared/lib/format";
import { imageSrcSet } from "@shared/lib/product-image";
import type { CardSummaryDto } from "@shared/models/dto/card.dto";
import { useMessages } from "@/i18n/messages";

// Hình sản phẩm, luôn giữ tỷ lệ lá bài 5:7.
// Khi chưa có ảnh chụp thật (imageUrl = null) thì vẽ mặt thẻ / hộp / slab bằng CSS + SVG.

export type CardArtSource = Pick<
  CardSummaryDto,
  "id" | "name" | "productType" | "setCode" | "setName" | "number" | "rarity" | "language" | "art" | "finish" | "grade" | "imageUrl"
>;

interface CardArtProps {
  card: CardArtSource;
  /** Bề rộng ảnh trên màn hình (thuộc tính `sizes` của img), để trình duyệt chọn cỡ ảnh vừa đủ. */
  sizes?: string;
  priority?: boolean;
  className?: string;
}

const container: CSSProperties = { containerType: "inline-size" };

function seedFrom(text: string): number {
  let hash = 2166136261;
  for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return Math.abs(hash) || 1;
}

/** Dãy số giả ngẫu nhiên cố định theo seed (Park–Miller), để mỗi sản phẩm luôn có cùng một hoạ tiết. */
function buildCircles(seed: number) {
  const values: number[] = [];
  let state = seed % 2147483647;
  for (let i = 0; i < 24; i++) {
    state = (state * 16807) % 2147483647;
    values.push(state / 2147483647);
  }
  return Array.from({ length: 6 }, (_, i) => ({
    cx: 10 + values[i * 4] * 80,
    cy: 12 + values[i * 4 + 1] * 76,
    r: 8 + values[i * 4 + 2] * 22,
    opacity: 0.12 + values[i * 4 + 3] * 0.25,
  }));
}

/** Hoạ tiết hình học cố định theo id (không phải hình nhân vật thật). */
function ArtShapes({ seed }: { seed: number }) {
  const circles = buildCircles(seed);

  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      {circles.map((circle, index) => (
        <circle key={index} cx={circle.cx} cy={circle.cy} r={circle.r} fill="#fff" opacity={circle.opacity} />
      ))}
      <polygon points="50,16 76,60 50,86 24,60" fill="#fff" opacity="0.85" />
      <polygon points="50,16 76,60 50,60" fill="#000" opacity="0.12" />
    </svg>
  );
}

function CardFace({ card, className }: { card: CardArtSource; className?: string }) {
  const { from, to } = card.art;
  return (
    <div
      style={{ ...container, background: `linear-gradient(160deg, ${from}, ${to})` }}
      className={cx("relative aspect-[5/7] overflow-hidden rounded-[4.5%/3.2%] p-[5%] shadow-[0_1px_0_rgb(0_0_0/0.25)]", className)}
    >
      <div className="flex h-full flex-col gap-[3%] rounded-[2.5%] bg-linear-to-b from-[#fbfbfb] to-[#ebebeb] p-[4.5%] text-ink">
        <div className="flex items-baseline justify-between gap-[4%] text-[6.4cqw] leading-none font-bold">
          <span className="truncate">{card.name}</span>
        </div>
        <div
          className="relative flex-1 overflow-hidden border-[0.9cqw]"
          style={{ borderColor: to, background: `radial-gradient(circle at 50% 60%, ${from}, ${to})` }}
        >
          <ArtShapes seed={seedFrom(card.id)} />
        </div>
        <div className="flex flex-col gap-[1.6cqw] py-[1cqw]">
          <span className="h-[2cqw] bg-[#d9d9d9]" />
          <span className="h-[2cqw] w-[72%] bg-[#d9d9d9]" />
        </div>
        <div className="flex justify-between font-mono text-[4.2cqw] leading-none text-[#555]">
          <span>
            {card.setCode} {card.number}
          </span>
          <span>{card.language}</span>
        </div>
      </div>
      {card.finish !== "normal" && <span className="holo-sheen" />}
    </div>
  );
}

/** Slab của thẻ đã chấm điểm: nhãn tối ở trên (hãng, điểm, số chứng nhận), thẻ trong vỏ nhựa. */
function GradedSlab({ card }: { card: CardArtSource }) {
  const grade = card.grade!;
  return (
    <div className="absolute inset-0 flex flex-col gap-[3%] rounded-[3%] border border-[#b9b9b9] bg-linear-to-b from-[#fafafa] to-[#dedede] p-[4%] shadow-[0_1px_0_rgb(0_0_0/0.2)]">
      <div className="flex items-stretch justify-between gap-[3%] bg-slab px-[4%] py-[3%] font-mono leading-tight text-white">
        <div className="min-w-0">
          <p className="truncate text-[4.6cqw]">{card.name}</p>
          <p className="truncate text-[3.8cqw] text-[#bdbdbd]">
            {card.setCode} {card.number} · #{grade.certNumber}
          </p>
        </div>
        <div className="flex flex-col items-end justify-between">
          <span className="text-[3.8cqw] text-[#bdbdbd]">{grade.company}</span>
          <span className="text-[9cqw] leading-none font-bold text-accent">{grade.score}</span>
        </div>
      </div>
      <CardFace card={card} className="mx-auto w-[74%]" />
    </div>
  );
}

function SealedBox({ card }: { card: CardArtSource }) {
  const { from, to } = card.art;
  return (
    <div
      className="absolute inset-[3%_7%] flex flex-col overflow-hidden rounded-[2%] shadow-[0_1px_0_rgb(0_0_0/0.25)]"
      style={{ background: `linear-gradient(160deg, ${from}, ${to})` }}
    >
      <div className="absolute inset-0 opacity-40">
        <ArtShapes seed={seedFrom(card.id)} />
      </div>
      <div className="relative h-[8%] bg-black/25" />
      <div className="relative flex flex-1 flex-col justify-between p-[9%] text-white [text-shadow:0_1px_0_rgb(0_0_0/0.35)]">
        <span className="font-mono text-[5cqw]">{card.setCode}</span>
        <span className="font-pixel text-[9.5cqw] leading-[1.05] break-words uppercase">{card.setName}</span>
        <span className="font-mono text-[5cqw]">{card.rarity}</span>
      </div>
    </div>
  );
}

/** Hình tạm của phụ kiện, chọn theo mã nhóm (setCode): binder, playmat, deck box, hộp đựng, còn lại là xấp sleeve. */
function AccessoryShape({ code }: { code: string }) {
  if (code === "BND") {
    return (
      <div className="grid flex-1 grid-cols-3 gap-[5%]">
        {Array.from({ length: 9 }, (_, index) => (
          <span key={index} className="rounded-[6%] border border-white/50 bg-white/10" />
        ))}
      </div>
    );
  }
  if (code === "PMT") {
    return (
      <div className="grid flex-1 place-items-center">
        <span className="grid aspect-[12/7] w-full grid-cols-5 gap-[4%] rounded-[4%] border-[0.8cqw] border-white/70 bg-white/10 p-[5%]">
          {Array.from({ length: 5 }, (_, index) => (
            <span key={index} className="rounded-[8%] border border-white/50" />
          ))}
        </span>
      </div>
    );
  }
  if (code === "DBX" || code === "BOX") {
    const tall = code === "DBX";
    return (
      <div className="grid flex-1 place-items-center">
        <span className={cx("flex flex-col overflow-hidden rounded-[4%] border-[0.8cqw] border-white/70", tall ? "h-[88%] w-[62%]" : "h-[48%] w-full")}>
          <span className="h-[22%] border-b-[0.8cqw] border-white/70 bg-white/25" />
          <span className="flex-1 bg-white/10" />
        </span>
      </div>
    );
  }
  return (
    <div className="relative flex-1">
      {[0, 1, 2].map((offset) => (
        <span
          key={offset}
          className="absolute aspect-[5/7] w-[64%] rounded-[5%] border-[0.8cqw] border-white/70 bg-white/15"
          style={{ left: `${10 + offset * 8}%`, top: `${4 + offset * 7}%` }}
        />
      ))}
    </div>
  );
}

function AccessoryTile({ card }: { card: CardArtSource }) {
  const t = useMessages();
  const { from, to } = card.art;
  return (
    <div
      className="absolute inset-[6%] flex flex-col justify-between rounded-[3%] p-[9%]"
      style={{ background: `linear-gradient(160deg, ${from}, ${to})` }}
    >
      <AccessoryShape code={card.setCode} />
      <span className="mt-[8%] font-mono text-[5cqw] text-white mix-blend-difference">
        {typeName(card.setCode, card.setName, t)}
      </span>
    </div>
  );
}

/** Mặt sau: slab có mã vạch và số chứng nhận, hoặc mặt lưng thẻ. */
function BackSide({ card }: { card: CardArtSource }) {
  const bars = Array.from({ length: 28 }, (_, index) => (seedFrom(`${card.id}${index}`) % 3) + 1);
  const back = (
    <div
      style={container}
      className="relative aspect-[5/7] overflow-hidden rounded-[4.5%/3.2%] bg-[#1d2b4f] p-[6%] shadow-[0_1px_0_rgb(0_0_0/0.25)]"
    >
      <div className="grid size-full place-items-center rounded-[3%] border-[1.2cqw] border-[#2f4880] bg-[repeating-linear-gradient(45deg,#22345e_0_6px,#1d2b4f_6px_12px)]">
        <span className="grid size-[38%] place-items-center rounded-full border-[1.4cqw] border-[#c7d3f0]/70 font-pixel text-[7cqw] text-[#c7d3f0]">
          CV
        </span>
      </div>
    </div>
  );

  if (!card.grade) return <div className="absolute inset-0">{back}</div>;

  return (
    <div className="absolute inset-0 flex flex-col gap-[3%] rounded-[3%] border border-[#b9b9b9] bg-linear-to-b from-[#fafafa] to-[#dedede] p-[4%]">
      <div className="flex items-center justify-between gap-[4%] bg-white px-[4%] py-[3%] font-mono text-ink">
        <span aria-hidden="true" className="flex h-[8cqw] items-stretch gap-[0.5cqw]">
          {bars.map((width, index) => (
            <span key={index} className="bg-ink" style={{ width: `${width * 0.35}cqw` }} />
          ))}
        </span>
        <span className="text-[4cqw]">#{card.grade.certNumber}</span>
      </div>
      <div className="mx-auto w-[74%]">{back}</div>
    </div>
  );
}

export function CardArt({
  card,
  side = "front",
  sizes = "(min-width: 1024px) 240px, 50vw",
  priority,
  className,
}: CardArtProps & { side?: "front" | "back" }) {
  const t = useMessages();
  const label = [
    card.name,
    card.setCode,
    card.number,
    card.grade && `${card.grade.company} ${card.grade.score}`,
    side === "back" && t.card.backLabel,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div role="img" aria-label={label} style={container} className={cx("relative aspect-[5/7] w-full", className)}>
      {side === "back" ? (
        <BackSide card={card} />
      ) : card.imageUrl ? (
        <img
          src={card.imageUrl}
          srcSet={imageSrcSet(card.imageUrl)}
          sizes={sizes}
          alt=""
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          className="absolute inset-0 size-full object-contain"
        />
      ) : card.productType === "graded" && card.grade ? (
        <GradedSlab card={card} />
      ) : card.productType === "sealed" ? (
        <SealedBox card={card} />
      ) : card.productType === "accessory" ? (
        <AccessoryTile card={card} />
      ) : (
        <CardFace card={card} className="absolute inset-0" />
      )}
    </div>
  );
}
