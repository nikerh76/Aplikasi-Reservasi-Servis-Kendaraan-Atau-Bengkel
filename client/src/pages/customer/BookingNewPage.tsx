import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CalendarX2, Car } from 'lucide-react'
import { Button, EmptyState, FormField, Input, LoadingSpinner, PageHeader, Textarea, useToast } from '@/components/shared'
import { CapacityBar, ErrorNotice } from '@/components/customer'
import { getErrorMessage } from '@/lib/api'
import { cn, formatRupiah } from '@/lib/utils'
import { bookingApi, serviceApi, vehicleApi } from '@/api/services'
import { useAsync } from '@/api/hooks'
import { todayISO } from '@/api/format'

const card = (active: boolean, disabled = false) => cn(
  'w-full rounded-card border bg-white p-4 text-left transition-colors',
  active ? 'border-brand ring-2 ring-brand/20' : 'border-line hover:border-line-strong',
  disabled && 'cursor-not-allowed opacity-50 hover:border-line')

export function BookingNewPage() {
  const nav = useNavigate()
  const toast = useToast()
  const vehicles = useAsync(() => vehicleApi.list())
  const services = useAsync(() => serviceApi.list())

  const [vehicleId, setVehicleId] = useState(0)
  const [packageId, setPackageId] = useState(0)
  const [extraIds, setExtraIds] = useState<number[]>([])
  const [date, setDate] = useState(todayISO())
  const [session, setSession] = useState('')
  const [complaint, setComplaint] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [touched, setTouched] = useState(false)

  const avail = useAsync(() => (date ? bookingApi.availability(date) : Promise.resolve([])), [date])
  const active = useMemo(() => (services.data ?? []).filter((s) => s.isActive !== false), [services.data])
  const packages = active.filter((s) => (s.category ?? 'Paket') === 'Paket')
  const extras = active.filter((s) => s.category === 'Tambahan')
  const sessions = avail.data ?? []

  const missing = !vehicleId ? 'Pilih kendaraan.' : !packageId ? 'Pilih paket servis.' : !date ? 'Pilih tanggal.' : !session ? 'Pilih sesi servis.' : null

  async function submit() {
    setTouched(true)
    if (missing) return
    setSubmitting(true)
    try {
      const b = await bookingApi.create({ vehicleId, serviceTypeId: packageId, additionalServiceIds: extraIds, bookingDate: date, session, complaint: complaint.trim() || undefined })
      toast.success('Booking berhasil dibuat', 'Datang sesuai jadwal ya.')
      nav(b?.id ? `/app/riwayat/${b.id}` : '/app/riwayat')
    } catch (e) {
      toast.error('Booking gagal', getErrorMessage(e))
      avail.reload(); setSession('') // kuota bisa berubah
    } finally { setSubmitting(false) }
  }

  if (vehicles.loading || services.loading) return <LoadingSpinner center />
  const error = vehicles.error ?? services.error
  if (error) return <ErrorNotice message={error} onRetry={() => { vehicles.reload(); services.reload() }} />
  if (!vehicles.data?.length) {
    return (
      <>
        <PageHeader title="Booking Servis" />
        <div className="rounded-card border border-line bg-white"><EmptyState icon={Car} title="Belum ada kendaraan" description="Tambahkan kendaraan di garasi sebelum membuat booking."
          action={<Button asChild><Link to="/app/garasi">Ke Garasi Saya</Link></Button>} /></div>
      </>
    )
  }

  const section = (n: number, title: string) => <h2 className="mb-3 text-base font-semibold text-ink"><span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand text-xs text-white">{n}</span>{title}</h2>
  const chosenPkg = packages.find((p) => p.id === packageId)
  const chosenExtras = extras.filter((x) => extraIds.includes(x.id))

  return (
    <>
      <PageHeader title="Booking Servis" description="Pilih kendaraan, paket, tanggal, dan sesi servis." />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-card border border-line bg-white p-5">
            {section(1, 'Pilih Kendaraan')}
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Kendaraan">
              {vehicles.data.map((v) => (
                <button key={v.id} type="button" role="radio" aria-checked={vehicleId === v.id} onClick={() => setVehicleId(v.id)} className={card(vehicleId === v.id)}>
                  <p className="font-semibold text-ink">{v.brand} {v.model}</p><p className="text-sm text-ink-muted">{v.plateNumber}</p>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-card border border-line bg-white p-5">
            {section(2, 'Pilih Paket Servis')}
            {packages.length === 0 && <p className="text-sm text-ink-muted">Belum ada paket servis tersedia.</p>}
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Paket servis">
              {packages.map((p) => (
                <button key={p.id} type="button" role="radio" aria-checked={packageId === p.id} onClick={() => setPackageId(p.id)} className={card(packageId === p.id)}>
                  <p className="font-semibold text-ink">{p.name}</p>
                  {p.description && <p className="mt-0.5 line-clamp-2 text-xs text-ink-muted">{p.description}</p>}
                  <p className="mt-2 text-sm font-bold text-brand">{formatRupiah(p.price)}{p.duration ? <span className="ml-2 font-normal text-ink-muted">· ±{p.duration} mnt</span> : null}</p>
                </button>
              ))}
            </div>
            {extras.length > 0 && (
              <fieldset className="mt-5">
                <legend className="mb-2 text-sm font-semibold text-ink">Layanan tambahan (opsional)</legend>
                <div className="space-y-2">
                  {extras.map((x) => (
                    <label key={x.id} className="flex cursor-pointer items-center gap-3 rounded-lg border border-line px-3 py-2 text-sm">
                      <input type="checkbox" className="h-4 w-4 accent-brand" checked={extraIds.includes(x.id)}
                        onChange={(e) => setExtraIds(e.target.checked ? [...extraIds, x.id] : extraIds.filter((i) => i !== x.id))} />
                      <span className="flex-1 text-ink">{x.name}</span><span className="tabular-nums text-ink-muted">{formatRupiah(x.price)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
          </section>

          <section className="rounded-card border border-line bg-white p-5">
            {section(3, 'Tanggal & Sesi')}
            <FormField label="Tanggal servis" required className="max-w-xs">
              <Input type="date" min={todayISO()} value={date} onChange={(e) => { setDate(e.target.value); setSession('') }} />
            </FormField>
            <div className="mt-4">
              {avail.loading ? <LoadingSpinner /> : avail.error ? <ErrorNotice message={avail.error} onRetry={avail.reload} /> : sessions.length === 0 ? (
                <EmptyState icon={CalendarX2} title="Tidak ada sesi" description="Bengkel belum membuka sesi pada tanggal ini. Coba tanggal lain." />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Sesi servis">
                  {sessions.map((s) => {
                    const full = s.booked >= s.capacity
                    return (
                      <button key={s.session} type="button" role="radio" aria-checked={session === s.session} disabled={full} onClick={() => setSession(s.session)} className={card(session === s.session, full)}>
                        <div className="mb-2 flex items-center justify-between"><p className="font-semibold text-ink">{s.session}</p>{full && <span className="text-xs font-semibold text-danger">Penuh</span>}</div>
                        <CapacityBar booked={s.booked} capacity={s.capacity} />
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </section>

          <section className="rounded-card border border-line bg-white p-5">
            {section(4, 'Keluhan Kendaraan')}
            <Textarea rows={4} maxLength={500} placeholder="Ceritakan keluhan, mis. rem berdecit atau mesin sulit hidup (opsional)" value={complaint} onChange={(e) => setComplaint(e.target.value)} />
            <p className="mt-1 text-right text-xs text-ink-subtle">{complaint.length}/500</p>
          </section>
        </div>

        <aside className="h-fit space-y-4 rounded-card border border-line bg-white p-5 lg:sticky lg:top-20">
          <h2 className="text-base font-semibold text-ink">Ringkasan</h2>
          <dl className="space-y-3 text-sm">
            <div><dt className="text-xs uppercase tracking-wider text-ink-muted">Kendaraan</dt><dd className="font-medium text-ink">{vehicles.data.find((v) => v.id === vehicleId)?.plateNumber ?? '—'}</dd></div>
            <div><dt className="text-xs uppercase tracking-wider text-ink-muted">Paket</dt><dd className="font-medium text-ink">{chosenPkg ? `${chosenPkg.name} — ${formatRupiah(chosenPkg.price)}` : '—'}</dd></div>
            {chosenExtras.length > 0 && <div><dt className="text-xs uppercase tracking-wider text-ink-muted">Tambahan</dt>{chosenExtras.map((x) => <dd key={x.id} className="font-medium text-ink">{x.name} — {formatRupiah(x.price)}</dd>)}</div>}
            <div><dt className="text-xs uppercase tracking-wider text-ink-muted">Jadwal</dt><dd className="font-medium text-ink">{date || '—'}{session ? ` · ${session}` : ''}</dd></div>
          </dl>
          <p className="text-xs text-ink-muted">Total tagihan dihitung bengkel setelah pengerjaan (termasuk suku cadang dan tenaga kerja).</p>
          {touched && missing && <p role="alert" className="text-sm text-danger">{missing}</p>}
          <Button variant="accent" size="lg" className="w-full" loading={submitting} onClick={submit}>Konfirmasi Booking</Button>
        </aside>
      </div>
    </>
  )
}
