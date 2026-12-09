import Image from 'next/image'
import { cn } from '@/lib/cn'

/**
 * Ảnh lá bài tỷ lệ 5:7. Khi chưa có ảnh thật thì vẽ khung giữ chỗ theo màu game,
 * để lưới sản phẩm vẫn gọn.
 */
export function CardArt({
  src,
  alt,
  name,
  meta,
  color = '#111111',
  sizes = '(min-width: 1280px) 16vw, (min-width: 768px) 25vw, 50vw',
  priority = false,
  ratio = 'card',
  className,
}: {
  src: string | null | undefined
  alt: string
  name: string
  meta?: string
  color?: string
  sizes?: string
  priority?: boolean
  ratio?: 'card' | 'square'
  className?: string
}) {
  return (
    <div
      className={cn(
        'relative w-full overflow-hidden bg-paper',
        ratio === 'card' ? 'aspect-[5/7]' : 'aspect-square',
        className,
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-contain"
        />
      ) : (
        <Placeholder name={name} meta={meta} color={color} />
      )}
    </div>
  )
}

function Placeholder({ name, meta, color }: { name: string; meta?: string; color: string }) {
  return (
    <div
      role="img"
      aria-label={name}
      className="absolute inset-[6%] flex flex-col justify-between border border-ink/80 p-[7%]"
      style={{
        background: `linear-gradient(160deg, ${color}33 0%, #f4f4f4 45%, ${color}22 100%)`,
      }}
    >
      <div
        aria-hidden
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'linear-gradient(to right, #11111114 1px, transparent 1px), linear-gradient(to bottom, #11111114 1px, transparent 1px)',
          backgroundSize: '12.5% 8.9%',
        }}
      />
      <span className="relative line-clamp-3 text-[clamp(10px,2.6vw,15px)] font-bold leading-tight">
        {name}
      </span>
      <span className="relative flex items-end justify-between gap-2">
        <span className="font-mono text-[clamp(8px,1.8vw,11px)] uppercase text-ink/70">{meta}</span>
        <span aria-hidden className="size-3 shrink-0" style={{ background: color }} />
      </span>
    </div>
  )
}
