import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { CalendarDays } from 'lucide-react'
import { Navbar, Sidebar, type NavbarUser } from '@/components/shared'
import { formatDate } from '@/lib/utils'
import { adminBrand, adminNavItems } from './adminNav'

export interface AdminLayoutProps {
  /** Data admin yang login. Nanti diisi dari GET /auth/me. */
  user?: NavbarUser
  onLogout?: () => void
}

/**
 * Kerangka semua halaman admin: Sidebar navy + Navbar + area konten.
 * Pakai sebagai elemen route induk:
 *   <Route path="/admin" element={<AdminLayout user={...} onLogout={...} />}> ...child routes... </Route>
 * Proteksi role (admin only) dipasang DI LUAR layout ini lewat ProtectedRoute milik tim.
 */
export function AdminLayout({ user, onLogout }: AdminLayoutProps) {
  const [open, setOpen] = useState(false)
  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar brand={adminBrand} items={adminNavItems} onLogout={onLogout} open={open} onClose={() => setOpen(false)} />
      <div className="lg:pl-64">
        <Navbar
          onMenuClick={() => setOpen(true)}
          user={user}
          right={
            <span className="hidden items-center gap-2 rounded-lg border border-brand-100 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand md:inline-flex">
              <CalendarDays className="h-4 w-4" />Hari Ini: {formatDate(new Date(), { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
          }
        />
        <main className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
