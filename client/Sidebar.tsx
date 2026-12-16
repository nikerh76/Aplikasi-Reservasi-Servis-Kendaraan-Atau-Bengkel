import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-colors disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-brand text-white hover:bg-brand-600',
        accent: 'bg-accent text-navy hover:bg-accent-600 hover:text-white',
        secondary: 'border border-line bg-white text-ink hover:bg-canvas',
        ghost: 'text-ink hover:bg-slate-100',
        danger: 'bg-danger text-white hover:bg-red-700',
        'danger-soft': 'border border-red-200 bg-danger-soft text-danger hover:bg-red-100',
        link: 'text-brand underline-offset-4 hover:underline px-0',
      },
      size: { sm: 'h-8 px-3 text-xs', md: 'h-10 px-4 text-sm', lg: 'h-11 px-6 text-sm', icon: 'h-9 w-9' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  loading?: boolean
  /** Render sebagai child (mis. <Link>) */
  asChild?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading, asChild, disabled, children, type = 'button', ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp ref={ref} type={asChild ? undefined : type} disabled={disabled || loading} className={cn(buttonVariants({ variant, size }), className)} {...props}>
        {asChild ? children : (<>{loading && <Loader2 className="h-4 w-4 animate-spin" />}{children}</>)}
      </Comp>
    )
  },
)
Button.displayName = 'Button'
