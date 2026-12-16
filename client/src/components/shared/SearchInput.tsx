import { useEffect, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface SearchInputProps {
  value?: string
  onChange: (value: string) => void
  placeholder?: string
  /** Jeda (ms) sebelum onChange dipanggil, agar tidak menembak API tiap ketikan. Default 300. */
  debounceMs?: number
  className?: string
}

export function SearchInput({ value = '', onChange, placeholder = 'Cari…', debounceMs = 300, className }: SearchInputProps) {
  const [local, setLocal] = useState(value)
  const first = useRef(true)

  useEffect(() => setLocal(value), [value])
  useEffect(() => {
    if (first.current) { first.current = false; return }
    const t = setTimeout(() => { if (local !== value) onChange(local) }, debounceMs)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [local])

  return (
    <div className={cn('relative w-full sm:max-w-sm', className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
      <input
        type="search"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-10 w-full rounded-lg border border-line-strong bg-white pl-9 pr-9 text-sm placeholder:text-ink-subtle focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 [&::-webkit-search-cancel-button]:hidden"
      />
      {local && (
        <button type="button" aria-label="Hapus pencarian" onClick={() => { setLocal(''); onChange('') }}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-ink-subtle hover:bg-slate-100 hover:text-ink">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
