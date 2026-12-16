import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface FormFieldProps {
  label: string
  /** Pesan error (mis. dari react-hook-form: errors.nama?.message) */
  error?: string
  hint?: ReactNode
  required?: boolean
  className?: string
  /** Satu elemen input (Input/Select/Textarea). id & aria-* disambungkan otomatis. */
  children: ReactElement
}

export function FormField({ label, error, hint, required, className, children }: FormFieldProps) {
  const id = useId()
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined
  const control = isValidElement(children)
    ? cloneElement(children as ReactElement<Record<string, unknown>>, { id, 'aria-describedby': describedBy, invalid: !!error })
    : children
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}{required && <span className="ml-0.5 text-danger">*</span>}
      </label>
      {control}
      {error ? <p id={`${id}-err`} role="alert" className="text-xs text-danger">{error}</p>
        : hint ? <p id={`${id}-hint`} className="text-xs text-ink-muted">{hint}</p> : null}
    </div>
  )
}
