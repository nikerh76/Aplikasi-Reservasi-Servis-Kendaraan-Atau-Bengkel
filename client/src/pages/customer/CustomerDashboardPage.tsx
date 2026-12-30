import { Link } from 'react-router-dom'
import { CalendarCheck, Car, CheckCircle2, CalendarClock } from 'lucide-react'
import { Button, DataTable, PageHeader, StatCard, StatusBadge, type Column } from '@/components/shared'
import { ErrorNotice } from '@/components/customer'
import { useAuth } from '@/auth'
import { customerDashboardApi } from '@/api/services'
import { useAsync } from '@/api/hooks'
import { bookingCode, safeDate, vehicleLabel } from '@/api/format'
import type { Booking } from '@/api/types'

export function CustomerDashboardPage() {
  const { user } = useAuth()
  const { data, loading, error, reload } = useAsync(() => customerDashboardApi.get())
  const columns: Column<Booking>[] = [
    { key: 'code', header: 'Kode', cell: (b) => <Link className="font-semibold text-brand hover:underline" to={`/app/riwayat/${b.id}`}>{bookingCode(b)}</Link> },
    { key: 'vehicle', header: 'Kendaraan', cell: (b) => vehicleLabel(b.vehicle) },
    { key: 'date', header: 'Jadwal', cell: (b) => `${safeDate(b.bookingDate)} · ${b.session}` },
    { key: 'status', header: 'Status', cell: (b) => <StatusBadge status={b.status} dot /> },
  ]
  return (
    <>
      <PageHeader title={`Halo, ${user?.name.split(' ')[0] ?? 'Pelanggan'}!`} description="Ringkasan kendaraan dan reservasi servismu."
        actions={<Button asChild variant="accent"><Link to="/app/booking">Booking Servis</Link></Button>} />
      {error && <div className="mb-4"><ErrorNotice message={error} onRetry={reload} /></div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard loading={loading} label="Kendaraan Saya" value={data?.totalVehicles ?? 0} icon={Car} />
        <StatCard loading={loading} label="Booking Aktif" value={data?.activeBookings ?? 0} icon={CalendarCheck} tone="accent" />
        <StatCard loading={loading} label="Servis Selesai" value={data?.completedServices ?? 0} icon={CheckCircle2} tone="success" />
      </div>
      {data?.nextServiceDate && (
        <div className="mt-6 flex items-start gap-3 rounded-card border border-accent/40 bg-accent-50 p-4 text-sm">
          <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-accent-600" />
          <p><span className="font-semibold text-ink">Rekomendasi servis berikutnya: {safeDate(data.nextServiceDate)}.</span> {data.nextServiceNote}</p>
        </div>
      )}
      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink">Jadwal Mendatang</h2>
          <Link to="/app/riwayat" className="text-sm font-semibold text-brand hover:underline">Semua riwayat</Link>
        </div>
        <DataTable columns={columns} data={data?.upcomingBookings ?? []} rowKey={(b) => b.id} loading={loading} />
      </section>
    </>
  )
}
