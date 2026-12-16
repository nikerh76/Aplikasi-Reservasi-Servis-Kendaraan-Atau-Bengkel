import { cn } from '@/lib/utils'

export interface PaginationProps {
  page: number // 1-based
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  /** Kata benda untuk ringkasan: "Menampilkan 1–6 dari 20 booking" */
  itemLabel?: string
  className?: string
}

function range(page: number, pages: number): (number | '…')[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1)
  const out: (number | '…')[] = [1]
  const s = Math.max(2, page - 1), e = Math.min(pages - 1, page + 1)
  if (s > 2) out.push('…')
  for (let i = s; i <= e; i++) out.push(i)
  if (e < pages - 1) out.push('…')
  out.push(pages)
  return out
}

export function Pagination({ page, pageSize, total, onPageChange, itemLabel = 'data', className }: PaginationProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(total, page * pageSize)
  const btn = 'h-8 min-w-8 rounded-lg px-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40'
  return (
    <div className={cn('flex flex-col items-center justify-between gap-3 border-t border-line px-4 py-3 sm:flex-row', className)}>
      <p className="text-xs text-ink-muted">Menampilkan {from}–{to} dari {total} {itemLabel}</p>
      <nav aria-label="Pagination" className="flex items-center gap-1">
        <button className={cn(btn, 'border border-line text-ink hover:bg-canvas')} disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Sebelumnya</button>
        {range(page, pages).map((p, i) => p === '…'
          ? <span key={`e${i}`} className="px-1 text-ink-subtle">…</span>
          : <button key={p} aria-current={p === page ? 'page' : undefined} onClick={() => onPageChange(p)}
              className={cn(btn, p === page ? 'bg-brand text-white' : 'text-ink hover:bg-slate-100')}>{p}</button>)}
        <button className={cn(btn, 'border border-line text-ink hover:bg-canvas')} disabled={page >= pages} onClick={() => onPageChange(page + 1)}>Berikutnya</button>
      </nav>
    </div>
  )
}
