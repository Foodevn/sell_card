import { cn } from '@/lib/cn'

const VARIANTS = {
  primary: 'bg-accent text-accent-ink hover:brightness-95 disabled:bg-grid disabled:text-muted',
  dark: 'bg-ink text-white hover:bg-black disabled:bg-grid disabled:text-muted',
  outline:
    'border border-ink bg-transparent text-ink hover:bg-ink hover:text-white disabled:border-grid disabled:text-muted',
  ghost: 'bg-transparent text-ink hover:bg-black/5',
  danger: 'border border-danger text-danger hover:bg-danger hover:text-white',
} as const

const SIZES = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-11 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
} as const

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof VARIANTS
  size?: keyof typeof SIZES
}

export function buttonClass(
  variant: keyof typeof VARIANTS = 'primary',
  size: keyof typeof SIZES = 'md',
) {
  return cn(
    'inline-flex items-center justify-center gap-2 font-semibold transition-colors disabled:cursor-not-allowed',
    VARIANTS[variant],
    SIZES[size],
  )
}

export function Button({ variant = 'primary', size = 'md', className, ...props }: ButtonProps) {
  return <button className={cn(buttonClass(variant, size), className)} {...props} />
}
