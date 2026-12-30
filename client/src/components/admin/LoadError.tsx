import { AlertCircle } from 'lucide-react'
import { Button } from '@/components/shared'

/** Pesan gagal-muat untuk halaman admin, dengan tombol "Coba lagi". */
export function LoadError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-card border border-red-200 bg-danger-soft px-6 py-10 text-center">
      <AlertCircle className="h-8 w-8 text-danger" />
      <div>
        <p className="font-semibold text-ink">Data tidak dapat dimuat</p>
        <p className="mt-1 text-sm text-ink-muted">{message}</p>
      </div>
      {onRetry && <Button variant="secondary" size="sm" onClick={onRetry}>Coba lagi</Button>}
    </div>
  )
}
