import { cn } from '@/lib/utils'

/** Progress kapasitas sesi: hijau < 70%, oranye < 100%, merah penuh. */
export function CapacityBar({ booked, capacity }: { booked: number; capacity: number }) {
  const pct = capacity > 0 ? Math.min(100, Math.round((booked / capacity) * 100)) : 0
  const color = pct >= 100 ? 'bg-danger' : pct >= 70 ? 'bg-accent' : 'bg-success'
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs text-ink-muted">
        <span>{booked} / {capacity} terisi</span><span className="font-semibold">{pct}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className={cn('h-full rounded-full transition-all', color)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
