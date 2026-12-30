import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import { Button, ConfirmDialog, LoadingSpinner, PageHeader, StatusBadge, useToast } from '@/components/shared'
import { ErrorNotice } from '@/components/customer'
import { getErrorMessage } from '@/lib/api'
import { cn, formatRupiah } from '@/lib/utils'
import { bookingApi } from '@/api/services'
import { useAsync } from '@/api/hooks'
import { bookingCode, safeDate, vehicleLabel } from '@/api/format'
import { BOOKING_STATUSES } from '@/api/types'

export function CustomerBookingDetailPage() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const toast = useToast()
  const { data: b, loading, error, reload } = useAsync(() => bookingApi.get(id), [id])
  const [cancelOpen, setCancelOpen] = useState(false)

  async function cancel() {
    if (!b) return
    try { await bookingApi.remove(b.id); toast.success('Booking dibatalkan'); nav('/app/riwayat') }
    catch (e) { toast.error('Gagal membatalkan', getErrorMessage(e)); throw e }
  }

  if (loading && !b) return <LoadingSpinner center />
  if (error || !b) return <ErrorNotice message={error ?? 'Booking tidak ditemukan.'} onRetry={reload} />
  const step = BOOKING_STATUSES.indexOf(b.status)
  const info: [string, string][] = [
    ['Kendaraan', vehicleLabel(b.vehicle)], ['Jadwal', `${safeDate(b.bookingDate)} · ${b.session}`],
    ['Paket servis', b.servicePackage?.name ?? '—'], ['Keluhan', b.complaint || '—'],
  ]

  return (
    <>
      <PageHeader title={`Booking ${bookingCode(b)}`} breadcrumbs={[{ label: 'Riwayat Servis', to: '/app/riwayat' }, { label: bookingCode(b) }]} badge={<StatusBadge status={b.status} dot />}
        actions={b.status === 'Menunggu' ? <Button variant="danger-soft" onClick={() => setCancelOpen(true)}>Batalkan Booking</Button> : undefined} />

      <ol className="mb-6 grid grid-cols-3 gap-2 rounded-card border border-line bg-white p-4" aria-label="Progres servis">
        {BOOKING_STATUSES.map((s, i) => (
          <li key={s} className="flex flex-col items-center gap-1 text-center">
            <span className={cn('flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold', i <= step ? 'bg-brand text-white' : 'bg-slate-100 text-ink-subtle')}>{i < step || b.status === 'Selesai' ? <Check className="h-4 w-4" /> : i + 1}</span>
            <span className={cn('text-xs font-semibold', i <= step ? 'text-ink' : 'text-ink-subtle')}>{s}</span>
          </li>
        ))}
      </ol>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-card border border-line bg-white p-5">
            <h2 className="mb-4 text-base font-semibold text-ink">Informasi Booking</h2>
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              {info.map(([k, v]) => <div key={k}><dt className="text-xs uppercase tracking-wider text-ink-muted">{k}</dt><dd className="mt-0.5 font-medium text-ink">{v}</dd></div>)}
            </dl>
          </section>
          {b.serviceNotes && (
            <section className="rounded-card border border-line bg-white p-5">
              <h2 className="mb-2 text-base font-semibold text-ink">Catatan Mekanik</h2><p className="whitespace-pre-line text-sm text-ink">{b.serviceNotes}</p>
            </section>
          )}
        </div>
        <aside className="h-fit rounded-card border border-line bg-white p-5">
          <h2 className="mb-4 text-base font-semibold text-ink">Rincian Biaya</h2>
          <ul className="divide-y divide-line text-sm">
            {(b.lines ?? []).length === 0 && <li className="py-2 text-ink-muted">Rincian akan muncul setelah pengerjaan.</li>}
            {(b.lines ?? []).map((l, i) => (
              <li key={l.id ?? i} className="flex justify-between gap-3 py-2"><span>{l.name}<span className="block text-xs text-ink-muted">{l.qty} × {formatRupiah(l.price)}</span></span><span className="tabular-nums">{formatRupiah(l.subtotal)}</span></li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t border-line pt-3 text-base font-bold text-ink"><span>Total</span><span className="tabular-nums">{b.totalAmount != null ? formatRupiah(b.totalAmount) : '—'}</span></div>
          {b.status === 'Selesai' && <Button asChild variant="secondary" className="mt-4 w-full"><Link to="/app/invoice">Lihat Invoice</Link></Button>}
        </aside>
      </div>
      <ConfirmDialog open={cancelOpen} onOpenChange={setCancelOpen} tone="danger" title="Batalkan booking ini?" description="Kuota sesi akan dilepas dan booking tidak dapat dikembalikan."
        confirmLabel="Ya, batalkan" cancelLabel="Tidak" onConfirm={cancel} />
    </>
  )
}
