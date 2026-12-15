import { useState } from 'react'
import { Download, Eye } from 'lucide-react'
import { Button, DataTable, Modal, PageHeader, Pagination, SearchInput, StatusBadge, useToast, type Column } from '@/components/shared'
import { ErrorNotice, StatusTabs } from '@/components/customer'
import { getErrorMessage } from '@/lib/api'
import { formatRupiah } from '@/lib/utils'
import { invoiceApi } from '@/api/services'
import { useAsync, useTable } from '@/api/hooks'
import { bookingCode, safeDate, vehicleLabel } from '@/api/format'
import { exportInvoicePdf } from '@/api/invoicePdf'
import type { Invoice } from '@/api/types'

const sortValues = { invoiceNumber: (i: Invoice) => i.invoiceNumber, issuedAt: (i: Invoice) => i.issuedAt, total: (i: Invoice) => i.totalAmount }
const searchText = (i: Invoice) => `${i.invoiceNumber} ${i.booking?.vehicle?.plateNumber ?? ''}`

export function CustomerInvoicesPage() {
  const toast = useToast()
  const { data, loading, error, reload } = useAsync(() => invoiceApi.list())
  const rows = data ?? []
  const [flt, setFlt] = useState('all')
  const t = useTable(rows, { searchText, sortValues, defaultSort: { key: 'issuedAt', dir: 'desc' }, filter: (i) => flt === 'all' || i.paymentStatus === flt })
  const [view, setView] = useState<Invoice | null>(null)

  async function pdf(inv: Invoice) {
    try { await exportInvoicePdf(inv) } catch (e) { toast.error('Gagal membuat PDF', getErrorMessage(e)) }
  }
  const columns: Column<Invoice>[] = [
    { key: 'invoiceNumber', header: 'No. Invoice', sortable: true, cell: (i) => <span className="font-semibold text-ink">{i.invoiceNumber}</span> },
    { key: 'vehicle', header: 'Kendaraan', cell: (i) => vehicleLabel(i.booking?.vehicle) },
    { key: 'issuedAt', header: 'Tanggal', sortable: true, cell: (i) => safeDate(i.issuedAt) },
    { key: 'total', header: 'Total', sortable: true, align: 'right', cell: (i) => <span className="font-semibold tabular-nums">{formatRupiah(i.totalAmount)}</span> },
    { key: 'status', header: 'Pembayaran', cell: (i) => <StatusBadge status={i.paymentStatus} dot /> },
    { key: 'actions', header: '', align: 'right', cell: (i) => (
      <div className="flex justify-end gap-1">
        <Button variant="ghost" size="icon" aria-label="Lihat invoice" onClick={() => setView(i)}><Eye className="h-4 w-4" /></Button>
        <Button variant="ghost" size="icon" aria-label="Unduh PDF" onClick={() => pdf(i)}><Download className="h-4 w-4" /></Button>
      </div>) },
  ]
  const tabs = [{ value: 'all', label: 'Semua', count: rows.length }, ...['Belum Lunas', 'Lunas'].map((s) => ({ value: s, label: s, count: rows.filter((i) => i.paymentStatus === s).length }))]

  return (
    <>
      <PageHeader title="Invoice Saya" description="Tagihan servis kendaraanmu." />
      {error && <div className="mb-4"><ErrorNotice message={error} onRetry={reload} /></div>}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <StatusTabs items={tabs} value={flt} onChange={(v) => { setFlt(v); t.resetPage() }} />
        <SearchInput value={t.search} onChange={t.setSearch} placeholder="Cari no. invoice / plat…" className="sm:w-64" />
      </div>
      <DataTable columns={columns} data={t.pageRows} rowKey={(i) => i.id} loading={loading} sort={t.sort} onSortChange={t.setSort}
        footer={<Pagination page={t.page} pageSize={t.pageSize} total={t.total} onPageChange={t.setPage} itemLabel="invoice" />} />

      <Modal open={!!view} onOpenChange={(o) => !o && setView(null)} size="lg" title={view?.invoiceNumber ?? 'Invoice'} description={view?.booking ? `Booking ${bookingCode(view.booking)} · ${safeDate(view.issuedAt)}` : undefined}
        footer={view && <><Button variant="secondary" onClick={() => setView(null)}>Tutup</Button><Button onClick={() => pdf(view)}><Download className="h-4 w-4" />Unduh PDF</Button></>}>
        {view && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between"><span className="text-ink-muted">{vehicleLabel(view.booking?.vehicle)}</span><StatusBadge status={view.paymentStatus} dot /></div>
            <ul className="divide-y divide-line rounded-lg border border-line">
              {(view.booking?.lines ?? []).map((l, i) => <li key={i} className="flex justify-between gap-3 px-3 py-2"><span>{l.name}<span className="block text-xs text-ink-muted">{l.qty} × {formatRupiah(l.price)}</span></span><span className="tabular-nums">{formatRupiah(l.subtotal)}</span></li>)}
              {(view.booking?.lines ?? []).length === 0 && <li className="px-3 py-2 text-ink-muted">Tidak ada rincian.</li>}
            </ul>
            <div className="flex justify-between text-base font-bold text-ink"><span>Total</span><span className="tabular-nums">{formatRupiah(view.totalAmount)}</span></div>
          </div>
        )}
      </Modal>
    </>
  )
}
