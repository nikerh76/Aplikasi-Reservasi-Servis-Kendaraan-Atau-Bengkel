import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/utils'

const ICON_TONE = { brand: 'bg-brand-50 text-brand', accent: 'bg-accent-100 text-accent-600', success: 'bg-success-soft text-success', danger: 'bg-danger-soft text-danger', neutral: 'bg-slate-100 text-slate-600' }

export interface StatCardProps {
  label: string
  value: ReactNode
  icon?: LucideIcon
  tone?: keyof typeof ICON_TONE
  /** Teks kecil di bawah angka */
  caption?: ReactNode
  /** Perubahan, mis. 12 → "+12%" hijau; -3 → "-3%" merah */
  trend?: number
  loading?: boolean
  className?: string
}

export function StatCard({ label, value, icon: Icon, tone = 'brand', caption, trend, loading, className }: StatCardProps) {
  return (
    <div className={cn('rounded-card border border-line bg-white p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">{label}</p>
        {Icon && <span className={cn('flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg', ICON_TONE[tone])}><Icon className="h-5 w-5" /></span>}
      </div>
      {loading ? <div className="mt-3 h-8 w-24 animate-pulse rounded bg-slate-100" /> : (
        <p className="tabular mt-2 text-3xl font-bold tracking-tight text-ink">{value}</p>
      )}
      {(caption || trend !== undefined) && !loading && (
        <p className="mt-1 flex items-center gap-1 text-xs text-ink-muted">
          {trend !== undefined && (
            <span className={cn('inline-flex items-center gap-0.5 font-medium', trend >= 0 ? 'text-success' : 'text-danger')}>
              {trend >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
              {trend > 0 ? '+' : ''}{trend}%
            </span>
          )}
          {caption}
        </p>
      )}
    </div>
  )
}
