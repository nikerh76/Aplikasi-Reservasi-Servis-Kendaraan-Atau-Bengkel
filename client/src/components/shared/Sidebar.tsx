import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { LogOut, X, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface SidebarItem { label: string; to: string; icon: LucideIcon; end?: boolean }

export interface SidebarProps {
  brand: { name: string; subtitle?: string; icon: LucideIcon }
  items: SidebarItem[]
  /** Slot di atas menu, mis. tombol "Booking Baru" (customer) */
  top?: ReactNode
  onLogout?: () => void
  /** Kontrol drawer di layar < lg */
  open?: boolean
  onClose?: () => void
}

/**
 * Sidebar navy generik: dipakai admin dan customer — cukup beri `items` yang berbeda.
 * Desktop (>=1024px): tetap tampil. Di bawah itu: drawer (buka lewat prop `open`).
 */
export function Sidebar({ brand, items, top, onLogout, open = false, onClose }: SidebarProps) {
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-navy/50 lg:hidden" onClick={onClose} aria-hidden />}
      <aside className={cn(
        'fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy text-white transition-transform duration-200 lg:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full',
      )}>
        <div className="flex items-center gap-3 px-5 py-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand"><brand.icon className="h-5 w-5" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-lg font-bold leading-tight">{brand.name}</p>
            {brand.subtitle && <p className="truncate text-xs text-slate-300">{brand.subtitle}</p>}
          </div>
          <button aria-label="Tutup menu" onClick={onClose} className="rounded p-1 text-slate-300 hover:bg-white/10 lg:hidden"><X className="h-5 w-5" /></button>
        </div>
        {top && <div className="px-4 pb-2">{top}</div>}
        <nav aria-label="Menu utama" className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {items.map((it) => (
            <NavLink key={it.to} to={it.to} end={it.end} onClick={onClose}
              className={({ isActive }) => cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive ? 'bg-brand text-white' : 'text-ink-subtle hover:bg-white/10 hover:text-white',
              )}>
              <it.icon className="h-5 w-5 flex-shrink-0" />{it.label}
            </NavLink>
          ))}
        </nav>
        {onLogout && (
          <div className="border-t border-white/10 p-3">
            <button onClick={onLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink-subtle hover:bg-white/10 hover:text-white">
              <LogOut className="h-5 w-5" />Keluar
            </button>
          </div>
        )}
      </aside>
    </>
  )
}
