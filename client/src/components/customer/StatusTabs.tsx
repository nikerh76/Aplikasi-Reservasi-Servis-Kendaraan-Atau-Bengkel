import { cn } from '@/lib/utils'

export interface TabItem { value: string; label: string; count?: number }

/** Chip filter status (Semua / Menunggu / Dikerjakan / Selesai). */
export function StatusTabs({ items, value, onChange }: { items: TabItem[]; value: string; onChange: (v: string) => void }) {
  return (
    <div role="tablist" className="flex flex-wrap gap-2">
      {items.map((t) => {
        const active = t.value === value
        return (
          <button key={t.value} role="tab" aria-selected={active} onClick={() => onChange(t.value)}
            className={cn('rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
              active ? 'border-brand bg-brand text-white' : 'border-line bg-white text-ink-muted hover:bg-canvas')}>
            {t.label}{t.count !== undefined && <span className={cn('ml-1.5', active ? 'text-white/80' : 'text-ink-subtle')}>{t.count}</span>}
          </button>
        )
      })}
    </div>
  )
}
