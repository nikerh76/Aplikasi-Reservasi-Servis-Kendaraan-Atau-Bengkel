import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { SortState } from '@/components/shared'
import { getErrorMessage } from '@/lib/api'

/** Muat data async + loading/error + reload. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)
  const fnRef = useRef(fn)
  fnRef.current = fn

  useEffect(() => {
    let alive = true
    setLoading(true); setError(null)
    fnRef.current()
      .then((d) => { if (alive) setData(d) })
      .catch((e) => { if (alive) setError(getErrorMessage(e, 'Gagal memuat data.')) })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])

  const reload = useCallback(() => setTick((t) => t + 1), [])
  return { data, loading, error, reload }
}

interface TableOpts<T> {
  pageSize?: number
  /** Teks yang dicari untuk tiap baris */
  searchText?: (row: T) => string
  filter?: (row: T) => boolean
  sortValues?: Record<string, (row: T) => string | number>
  defaultSort?: SortState | null
}

/** Pencarian + filter + sorting + paginasi di sisi klien. */
export function useTable<T>(rows: T[], opts: TableOpts<T>) {
  const { pageSize = 10, searchText, filter, sortValues, defaultSort = null } = opts
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<SortState | null>(defaultSort)
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    let out = rows
    if (filter) out = out.filter(filter)
    if (q && searchText) out = out.filter((r) => searchText(r).toLowerCase().includes(q))
    if (sort && sortValues?.[sort.key]) {
      const get = sortValues[sort.key]
      const dir = sort.dir === 'asc' ? 1 : -1
      out = [...out].sort((a, b) => {
        const x = get(a), y = get(b)
        return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'id')) * dir
      })
    }
    return out
  }, [rows, search, sort, filter, searchText, sortValues])

  const maxPage = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, maxPage)
  const pageRows = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage, pageSize])

  return {
    pageRows, total: filtered.length, page: safePage, pageSize,
    setPage, search, setSearch: (v: string) => { setSearch(v); setPage(1) },
    sort, setSort: (s: SortState | null) => { setSort(s); setPage(1) },
    resetPage: () => setPage(1),
  }
}
