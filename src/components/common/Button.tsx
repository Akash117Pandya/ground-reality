import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/utils/cn'

type Variant = 'primary' | 'secondary' | 'tertiary' | 'ghost' | 'danger' | 'navy'
type Size = 'sm' | 'md' | 'icon'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  icon?: ReactNode
  iconRight?: ReactNode
}

const variants: Record<Variant, string> = {
  primary:
    'bg-accent text-white hover:bg-accent-dark active:bg-accent-dark border border-transparent shadow-sm',
  secondary:
    'bg-white text-ink border border-line hover:border-[#CFD8E4] hover:bg-[#F9FAFC] active:bg-[#F2F5F9]',
  tertiary:
    'bg-transparent text-accent border border-transparent hover:bg-accent-soft hover:text-accent-dark',
  ghost:
    'bg-transparent text-ink-muted border border-transparent hover:bg-[#EEF2F7] hover:text-ink',
  danger: 'bg-danger text-white border border-transparent hover:bg-[#C24743]',
  navy: 'bg-navy text-white border border-transparent hover:bg-navy-soft',
}

const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-9 px-3.5 text-sm gap-2',
  icon: 'h-9 w-9 justify-center',
}

export function Button({
  variant = 'secondary',
  size = 'md',
  loading = false,
  icon,
  iconRight,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center rounded-md font-medium transition-colors duration-150 focus-ring disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        sizes[size],
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 size={15} className="animate-spin" aria-hidden /> : icon}
      {children}
      {iconRight}
    </button>
  )
}
