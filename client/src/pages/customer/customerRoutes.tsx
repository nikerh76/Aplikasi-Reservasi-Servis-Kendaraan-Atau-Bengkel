import { lazy } from 'react'
import { Route } from 'react-router-dom'
import { CustomerLayout } from '@/layouts/customer'

const page = <K extends string>(load: () => Promise<Record<K, React.ComponentType>>, name: K) =>
  lazy(() => load().then((m) => ({ default: m[name] })))

const CustomerDashboardPage = page(() => import('./CustomerDashboardPage'), 'CustomerDashboardPage')
const GaragePage = page(() => import('./GaragePage'), 'GaragePage')
const BookingNewPage = page(() => import('./BookingNewPage'), 'BookingNewPage')
const HistoryPage = page(() => import('./HistoryPage'), 'HistoryPage')
const CustomerBookingDetailPage = page(() => import('./CustomerBookingDetailPage'), 'CustomerBookingDetailPage')
const CustomerInvoicesPage = page(() => import('./CustomerInvoicesPage'), 'CustomerInvoicesPage')

/** Blok rute pelanggan (/app/*). Pasang di bawah <ProtectedRoute role="customer" />. */
export function customerRoutes() {
  return (
    <Route path="/app" element={<CustomerLayout />}>
      <Route index element={<CustomerDashboardPage />} />
      <Route path="garasi" element={<GaragePage />} />
      <Route path="booking" element={<BookingNewPage />} />
      <Route path="riwayat" element={<HistoryPage />} />
      <Route path="riwayat/:id" element={<CustomerBookingDetailPage />} />
      <Route path="invoice" element={<CustomerInvoicesPage />} />
    </Route>
  )
}
