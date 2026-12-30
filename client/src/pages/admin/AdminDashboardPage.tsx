import { Link } from 'react-router-dom'
import { CalendarCheck, Car, CheckCircle2, Clock, Hourglass, Receipt, Users, Wallet, Wrench } from 'lucide-react'
import { Button, DataTable, EmptyState, PageHeader, StatCard, StatusBadge, type Column } from '@/components/shared'
import { BookingChart, LoadError, RevenueChart } from '@/components/admin'
import { useAsync } from '@/api/hooks'
import type { Booking } from '@/api/types'
import { formatDate, formatNumber, formatRupiah } from '@/lib/utils'
import { adminDashboardApi } from './_shared/adminApi'

const columns: Column<Booking>[] = [
  { key: 'code', header: 'ID Booking', cell: (b) => <span className="tabular font-medium text-brand">{b.code ?? `#${b.id}`}</span> },
  { key: 'customer', header: 'Pelanggan', cell: (b) => b.customer?.name ?? '—' },
  { key: 'vehicle', header: 'Kendaraan', cell: (b) => b.vehicle
      ? <div><span className="tabular rounded bg-navy px-2 py-0.5 text-xs font-semibold text-white">{b.vehicle.plateNumber}</span><p className="mt-1 text-xs text-ink-muted">{b.vehicle.brand} {b.vehicle.model}</p></div>
      : '—' },
  { key: 'package', header: 'Paket Servis', cell: (b) => b.servicePackage?.name ?? '—' },
  { key: 'schedule', header: 'Jadwal', cell: (b) => <div className="whitespace-nowrap"><p>{formatDate(b.bookingDate)}</p><p className="text-xs text-ink-muted">{b.session}</p></div> },
  { key: 'status', header: 'Status', cell: (b) => <StatusBadge status={b.status} dot /> },
  { key: 'total', header: 'Total', align: 'right', cell: (b) => <span className="tabular">{b.totalAmount != null ? formatRupiah(b.totalAmount) : '—'}</span> },
]

export function AdminDashboardPage() {
  const { data: d, loading, error, reload } = useAsync(() => adminDashboardApi.get())

  if (error) return (<><PageHeader title="Dashboard Operasional Bengkel" /><LoadError message={error} onRetry={reload} /></>)

  return (
    <>
      <PageHeader title="Dashboard Operasional Bengkel" description="Pantau booking, progres servis, dan pendapatan bengkel."
        actions={<Button asChild variant="secondary"><Link to="/admin/jadwal"><Clock className="h-4 w-4" />Jadwal Hari Ini</Link></Button>} />

      <section aria-label="Ringkasan" className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard loading={loading} label="Total Pelanggan" icon={Users} value={formatNumber(d?.totalCustomers)} />
        <StatCard loading={loading} label="Total Kendaraan" icon={Car} value={formatNumber(d?.totalVehicles)} />
        <StatCard loading={loading} label="Booking Hari Ini" icon={CalendarCheck} value={formatNumber(d?.bookingsToday)} />
        <StatCard loading={loading} label="Booking Menunggu" icon={Hourglass} tone="accent" value={formatNumber(d?.pendingBookings)} caption="Perlu dikerjakan" />
        <StatCard loading={loading} label="Servis Dikerjakan" icon={Wrench} value={formatNumber(d?.inProgressBookings)} />
        <StatCard loading={loading} label="Servis Selesai" icon={CheckCircle2} tone="success" value={formatNumber(d?.completedBookings)} />
        <StatCard loading={loading} label="Pendapatan Bulan Ini" icon={Wallet} tone="success" value={formatRupiah(d?.revenueThisMonth)} />
        <StatCard loading={loading} label="Total Pendapatan" icon={Receipt} tone="neutral" value={formatRupiah(d?.totalRevenue)} />
      </section>

      <section aria-label="Grafik" className="mb-6 grid gap-4 lg:grid-cols-2">
        {loading ? (
          <>{[0, 1].map((i) => <div key={i} className="h-[340px] animate-pulse rounded-card border border-line bg-white" />)}</>
        ) : (
          <><BookingChart data={d?.monthly ?? []} /><RevenueChart data={d?.monthly ?? []} /></>
        )}
      </section>

      <section aria-label="Booking terbaru">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink">Booking Terbaru</h2>
          <Button asChild variant="link" size="sm"><Link to="/admin/booking">Lihat semua</Link></Button>
        </div>
        <DataTable columns={columns} data={d?.recentBookings ?? []} rowKey={(b) => b.id} loading={loading}
          empty={<EmptyState icon={CalendarCheck} title="Belum ada booking" description="Booking dari pelanggan akan muncul di sini." />} />
      </section>
    </>
  )
}
