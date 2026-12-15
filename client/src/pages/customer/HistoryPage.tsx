import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, DataTable, PageHeader, Pagination, SearchInput, StatusBadge, type Column } from '@/components/shared'
import { ErrorNotice, StatusTabs } from '@/components/customer'
import { bookingApi } from '@/api/services'
import { useAsync, useTable } from '@/api/hooks'
import { bookingCode, safeDate, vehicleLabel } from '@/api/format'
import { BOOKING_STATUSES, type Booking } from '@/api/types'

const sortValues = { code: (b: Booking) => b.id, date: (b: Booking) => b.bookingDate ?? '', status: (b: Booking) => b.status, total: (b: Booking) => b.totalAmount ?? 0 }
const searchText = (b: Booking) => `${bookingCode(b)} ${b.vehicle?.plateNumber ?? ''} ${b.vehicle?.brand ?? ''} ${b.vehicle?.model ?? ''} ${b.servicePackage?.name ?? ''}`

export function HistoryPage() {
  const { data, loading, error, reload } = useAsync(() => bookingApi.list())
  const rows = data ?? []
  const [status, setStatus] = useState('all')
  const t = useTable(rows, { searchText, sortValues, defaultSort: { key: 'date', dir: 'desc' }, filter: (b) => status === 'all' || b.status === status })
  const tabs = [{ value: 'all', label: 'Semua', count: rows.length }, ...BOOKING_STATUSES.map((s) => ({ value: s, label: s, count: rows.filter((b) => b.status === s).length }))]

  const columns: Column<Booking>[] = [
    { key: 'code', header: 'Kode', sortable: true, cell: (b) => <Link className="font-semibold text-brand hover:underline" to={`/app/riwayat/${b.id}`}>{bookingCode(b)}</Link> },
    { key: 'vehicle', header: 'Kendaraan', cell: (b) => vehicleLabel(b.vehicle) },
    { key: 'package', header: 'Paket', cell: (b) => b.servicePackage?.name ?? '—' },
    { key: 'date', header: 'Jadwal', sortable: true, cell: (b) => <span>{safeDate(b.bookingDate)}<span className="block text-xs text-ink-muted">{b.session}</span></span> },
    { key: 'status', header: 'Status', sortable: true, cell: (b) => <StatusBadge status={b.status} dot /> },
  ]
  return (
    <>
      <PageHeader title="Riwayat Servis" description="Semua reservasi dan servis kendaraanmu."
        actions={<Button asChild variant="accent"><Link to="/app/booking">Booking Baru</Link></Button>} />
      {error && <div className="mb-4"><ErrorNotice message={error} onRetry={reload} /></div>}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <StatusTabs items={tabs} value={status} onChange={(v) => { setStatus(v); t.resetPage() }} />
        <SearchInput value={t.search} onChange={t.setSearch} placeholder="Cari kode, plat, paket…" className="sm:w-64" />
      </div>
      <DataTable columns={columns} data={t.pageRows} rowKey={(b) => b.id} loading={loading} sort={t.sort} onSortChange={t.setSort}
        footer={<Pagination page={t.page} pageSize={t.pageSize} total={t.total} onPageChange={t.setPage} itemLabel="booking" />} />
    </>
  )
}
