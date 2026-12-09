/** Ghép className, bỏ giá trị rỗng. */
export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}
