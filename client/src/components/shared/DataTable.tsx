import type { ReactNode } from 'react'
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { EmptyState } from './EmptyState'
import { LoadingSpinner } from './LoadingSpinner'

export interface Column<T> {
  /** Kunci unik kolom */
  key: string
  header: ReactNode
  /** Render sel. Jika kosong, memakai row[key]. */
  cell?: (row: T, index: number) => ReactNode
  align?: 'left' | 'right' | 'center'
  className?: string
  /** Header bisa diklik untuk mengurutkan (butuh `sort` + `onSortChange` di DataTable). */
  sortable?: boolean
}

export interface SortState { key: string; dir: 'asc' | 'desc' }

export interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  rowKey: (row: T) => string | number
  loading?: boolean
  /** Ditampilkan saat data kosong */
  empty?: ReactNode
  onRowClick?: (row: T) => void
  /** Elemen di bawah tabel, biasanya <Pagination /> */
  footer?: ReactNode
  className?: string
  /** Sorting terkontrol: urutkan di server (kirim ke API) atau di klien, sesuai kebutuhan halaman. */
  sort?: SortState | null
  onSortChange?: (sort: SortState | null) => void
}

const ALIGN = { left: 'text-left', right: 'text-right', center: 'text-center' }

export function DataTable<T>({ columns, data, rowKey, loading, empty, onRowClick, footer, className, sort, onSortChange }: DataTableProps<T>) {
  return (
    <div className={cn('overflow-hidden rounded-card border border-line bg-white', className)}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line bg-canvas">
              {columns.map((c) => {
                const active = sort?.key === c.key
                const canSort = c.sortable && !!onSortChange
                const next = () => onSortChange?.(!active ? { key: c.key, dir: 'asc' } : sort!.dir === 'asc' ? { key: c.key, dir: 'desc' } : null)
                return (
                  <th key={c.key} scope="col" aria-sort={active ? (sort!.dir === 'asc' ? 'ascending' : 'descending') : undefined}
                    className={cn('whitespace-nowrap px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted', ALIGN[c.align ?? 'left'], c.className)}>
                    {canSort ? (
                      <button type="button" onClick={next} className={cn('inline-flex items-center gap-1 uppercase hover:text-ink', active && 'text-ink')}>
                        {c.header}
                        {active ? (sort!.dir === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />) : <ChevronsUpDown className="h-3 w-3 opacity-50" />}
                      </button>
                    ) : c.header}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {!loading && data.map((row, i) => (
              <tr key={rowKey(row)} onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn('transition-colors', onRowClick && 'cursor-pointer hover:bg-canvas')}>
                {columns.map((c) => (
                  <td key={c.key} className={cn('px-4 py-3.5 align-middle text-ink', ALIGN[c.align ?? 'left'], c.className)}>
                    {c.cell ? c.cell(row, i) : (row as Record<string, ReactNode>)[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {loading && <LoadingSpinner center />}
      {!loading && data.length === 0 && (empty ?? <EmptyState title="Data tidak ditemukan" description="Coba ubah kata kunci atau filter." />)}
      {footer}
    </div>
  )
}
