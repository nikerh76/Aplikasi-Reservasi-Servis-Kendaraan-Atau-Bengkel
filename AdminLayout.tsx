import { AlertCircle } from 'lucide-react'
import { Button } from '@/components/shared'

export function ErrorNotice({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex items-center gap-3 rounded-card border border-red-200 bg-danger-soft px-4 py-3 text-sm text-red-700">
      <AlertCircle className="h-5 w-5 shrink-0" />
      <p className="flex-1">{message}</p>
      {onRetry && <Button size="sm" variant="secondary" onClick={onRetry}>Coba lagi</Button>}
    </div>
  )
}
