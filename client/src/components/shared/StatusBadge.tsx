import { cn } from '@/lib/utils'

/**
 * Pemetaan status → warna. Menggunakan nilai Indonesia dari desain.
 * Jika backend memakai kode lain (mis. "PENDING"), tambahkan alias di STATUS_ALIAS.
 */
export type BadgeTone = 'wait' | 'work' | 'done' | 'cancel' | 'info' | 'neutral' | 'danger'

const TONE: Record<BadgeTone, string> = {
  wait: 'bg-status-waitBg text-status-waitFg',
  work: 'bg-status-workBg text-status-workFg',
  done: 'bg-status-doneBg text-status-doneFg',
  cancel: 'bg-red-100 text-red-700',
  danger: 'bg-red-100 text-red-700',
  info: 'bg-brand-50 text-brand',
  neutral: 'bg-slate-100 text-slate-600',
}

const STATUS_TONE: Record<string, BadgeTone> = {
  menunggu: 'wait', pending: 'wait', 'belum lunas': 'wait', menipis: 'wait', 'stok menipis': 'wait', cuti: 'wait',
  dikerjakan: 'work', 'in_progress': 'work', proses: 'work',
  selesai: 'done', completed: 'done', lunas: 'done', aktif: 'done', tersedia: 'done', 'stok aman': 'done',
  dibatalkan: 'cancel', cancelled: 'cancel', habis: 'danger', 'stok habis': 'danger',
  nonaktif: 'neutral',
}

export interface StatusBadgeProps {
  /** Teks status; warna otomatis dari pemetaan. */
  status: string
  /** Paksa warna tertentu. */
  tone?: BadgeTone
  /** Label tampilan (default = status). */
  label?: string
  dot?: boolean
  className?: string
}

export function StatusBadge({ status, tone, label, dot = false, className }: StatusBadgeProps) {
  const t = tone ?? STATUS_TONE[status.toLowerCase()] ?? 'neutral'
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide', TONE[t], className)}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {label ?? status}
    </span>
  )
}
