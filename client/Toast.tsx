import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export function LoadingSpinner({ className, label = 'Memuat…', center = false }: { className?: string; label?: string; center?: boolean }) {
  const el = (
    <span role="status" className={cn('inline-flex items-center gap-2 text-sm text-ink-muted', className)}>
      <Loader2 className="h-5 w-5 animate-spin text-brand" />
      <span>{label}</span>
    </span>
  )
  return center ? <div className="flex min-h-[200px] items-center justify-center">{el}</div> : el
}
