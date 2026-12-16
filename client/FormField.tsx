import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react'
import { cn } from '@/lib/utils'

type ToastType = 'success' | 'error' | 'info' | 'warning'
interface ToastItem { id: number; type: ToastType; title: string; description?: string }

interface ToastApi {
  success: (title: string, description?: string) => void
  error: (title: string, description?: string) => void
  info: (title: string, description?: string) => void
  warning: (title: string, description?: string) => void
}

const Ctx = createContext<ToastApi | null>(null)

const STYLE: Record<ToastType, { icon: typeof Info; border: string; color: string }> = {
  success: { icon: CheckCircle2, border: 'border-l-success', color: 'text-success' },
  error: { icon: AlertCircle, border: 'border-l-danger', color: 'text-danger' },
  info: { icon: Info, border: 'border-l-brand', color: 'text-brand' },
  warning: { icon: TriangleAlert, border: 'border-l-accent', color: 'text-accent-600' },
}

let uid = 0

/** Pasang sekali di root aplikasi (main.tsx), lalu pakai useToast() di mana saja. */
export function ToastProvider({ children, duration = 4000 }: { children: ReactNode; duration?: number }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const remove = useCallback((id: number) => setItems((l) => l.filter((t) => t.id !== id)), [])
  const push = useCallback((type: ToastType, title: string, description?: string) => {
    const id = ++uid
    setItems((l) => [...l, { id, type, title, description }])
    setTimeout(() => remove(id), duration)
  }, [duration, remove])

  const api = useMemo<ToastApi>(() => ({
    success: (t, d) => push('success', t, d), error: (t, d) => push('error', t, d),
    info: (t, d) => push('info', t, d), warning: (t, d) => push('warning', t, d),
  }), [push])

  return (
    <Ctx.Provider value={api}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed right-4 top-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
        {items.map((t) => {
          const S = STYLE[t.type]
          return (
            <div key={t.id} role="status" className={cn('pointer-events-auto flex items-start gap-3 rounded-lg border border-line border-l-4 bg-white p-4 shadow-float animate-toast-in', S.border)}>
              <S.icon className={cn('mt-0.5 h-5 w-5 flex-shrink-0', S.color)} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink">{t.title}</p>
                {t.description && <p className="mt-0.5 text-sm text-ink-muted">{t.description}</p>}
              </div>
              <button aria-label="Tutup" onClick={() => remove(t.id)} className="text-ink-subtle hover:text-ink"><X className="h-4 w-4" /></button>
            </div>
          )
        })}
      </div>
    </Ctx.Provider>
  )
}

export function useToast() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useToast harus dipakai di dalam <ToastProvider>')
  return c
}
