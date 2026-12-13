import type { ReactNode } from 'react'
import { Bell, Menu } from 'lucide-react'

export interface NavbarUser { name: string; role?: string; avatarUrl?: string }

export interface NavbarProps {
  /** Tombol hamburger (tampil < lg) */
  onMenuClick?: () => void
  /** Slot kiri, biasanya <SearchInput /> */
  left?: ReactNode
  /** Slot kanan sebelum notifikasi, mis. chip tanggal */
  right?: ReactNode
  user?: NavbarUser
  /** Tampilkan titik merah pada lonceng */
  hasNotification?: boolean
  onNotificationClick?: () => void
}

function initials(name: string) { return name.split(' ').slice(0, 2).map((s) => s[0]).join('').toUpperCase() }

export function Navbar({ onMenuClick, left, right, user, hasNotification, onNotificationClick }: NavbarProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-white/95 px-4 backdrop-blur sm:px-6">
      <button aria-label="Buka menu" onClick={onMenuClick} className="rounded-lg p-2 text-ink hover:bg-slate-100 lg:hidden"><Menu className="h-5 w-5" /></button>
      <div className="flex min-w-0 flex-1 items-center">{left}</div>
      <div className="flex items-center gap-3">
        {right}
        <button aria-label="Notifikasi" onClick={onNotificationClick} className="relative rounded-lg border border-line p-2 text-ink-muted hover:bg-canvas">
          <Bell className="h-5 w-5" />
          {hasNotification && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger ring-2 ring-white" />}
        </button>
        {user && (
          <div className="flex items-center gap-3 border-l border-line pl-3">
            {user.avatarUrl
              ? <img src={user.avatarUrl} alt="" className="h-9 w-9 rounded-full object-cover" />
              : <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand">{initials(user.name)}</span>}
            <div className="hidden text-right leading-tight sm:block">
              <p className="text-sm font-semibold text-ink">{user.name}</p>
              {user.role && <p className="text-xs text-ink-muted">{user.role}</p>}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
