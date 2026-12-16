import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export const fieldBase =
  'w-full rounded-lg border bg-white px-3 text-sm text-ink placeholder:text-ink-subtle transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-ink-subtle'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean
  /** Ikon/elemen di sisi kiri */
  leftIcon?: ReactNode
  /** Elemen di sisi kanan (mis. satuan "menit") */
  rightAddon?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({ className, invalid, leftIcon, rightAddon, ...props }, ref) => (
  <div className="relative">
    {leftIcon && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle [&>svg]:h-4 [&>svg]:w-4">{leftIcon}</span>}
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(fieldBase, 'h-10', invalid ? 'border-danger focus:border-danger focus:ring-danger/20' : 'border-line-strong', leftIcon && 'pl-9', rightAddon && 'pr-14', className)}
      {...props}
    />
    {rightAddon && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-muted">{rightAddon}</span>}
  </div>
))
Input.displayName = 'Input'

export const Textarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }>(
  ({ className, invalid, ...props }, ref) => (
    <textarea
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(fieldBase, 'min-h-[88px] py-2', invalid ? 'border-danger' : 'border-line-strong', className)}
      {...props}
    />
  ),
)
Textarea.displayName = 'Textarea'
