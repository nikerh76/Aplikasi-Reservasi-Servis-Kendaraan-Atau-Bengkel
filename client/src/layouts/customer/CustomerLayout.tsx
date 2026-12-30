import { Suspense, useState } from 'react'
import { Link, Outlet, useOutletContext } from 'react-router-dom'
import { LoadingSpinner, Navbar, Sidebar, Button, type NavbarUser } from '@/components/shared'
import { customerBrand, customerNavItems } from './customerNav'

export interface CustomerLayoutProps { user?: NavbarUser; onLogout?: () => void }

/** Kerangka halaman pelanggan; user/onLogout diambil dari <Outlet context> ProtectedRoute atau dari props. */
export function CustomerLayout(props: CustomerLayoutProps) {
  const ctx = useOutletContext<CustomerLayoutProps | null | undefined>()
  const user = props.user ?? ctx?.user
  const onLogout = props.onLogout ?? ctx?.onLogout
  const [open, setOpen] = useState(false)
  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar brand={customerBrand} items={customerNavItems} onLogout={onLogout} open={open} onClose={() => setOpen(false)}
        top={<Button asChild variant="accent" className="w-full" onClick={() => setOpen(false)}><Link to="/app/booking">Booking Sekarang</Link></Button>} />
      <div className="lg:pl-64">
        <Navbar onMenuClick={() => setOpen(true)} user={user} />
        <main className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-6">
          <Suspense fallback={<LoadingSpinner center />}><Outlet /></Suspense>
        </main>
      </div>
    </div>
  )
}
