import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatRupiah } from '@/lib/utils'
import type { MonthlyStat } from '@/pages/admin/_shared/types'

const monthLabel = (m: string) => new Date(`${m}-01T00:00:00`).toLocaleDateString('id-ID', { month: 'short' })
const compactRp = (v: number) => (v >= 1_000_000 ? `${+(v / 1_000_000).toFixed(1)} jt` : v >= 1_000 ? `${Math.round(v / 1_000)} rb` : String(v))
const axis = { fontSize: 12, fill: '#64748B' }

function ChartCard({ title, subtitle, children, empty }: { title: string; subtitle: string; children: React.ReactNode; empty: boolean }) {
  return (
    <section className="rounded-card border border-line bg-white p-5">
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      <p className="mb-4 text-xs text-ink-muted">{subtitle}</p>
      {empty
        ? <div className="flex h-64 items-center justify-center text-sm text-ink-muted">Belum ada data untuk ditampilkan.</div>
        : <div className="h-64">{children}</div>}
    </section>
  )
}

export function BookingChart({ data }: { data: MonthlyStat[] }) {
  const rows = data.map((d) => ({ ...d, label: monthLabel(d.month) }))
  return (
    <ChartCard title="Grafik Booking Bulanan" subtitle="Jumlah booking per bulan (6 bulan terakhir)" empty={!data.some((d) => d.bookings > 0)}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
          <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} />
          <YAxis allowDecimals={false} tick={axis} tickLine={false} axisLine={false} />
          <Tooltip cursor={{ fill: '#F1F5F9' }} formatter={(v: number) => [`${v} booking`, 'Booking']} labelStyle={{ color: '#1E293B' }} />
          <Bar dataKey="bookings" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

export function RevenueChart({ data }: { data: MonthlyStat[] }) {
  const rows = data.map((d) => ({ ...d, label: monthLabel(d.month) }))
  return (
    <ChartCard title="Grafik Pendapatan" subtitle="Pendapatan dari servis selesai per bulan" empty={!data.some((d) => d.revenue > 0)}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rows} margin={{ top: 4, right: 8, left: -8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
          <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} />
          <YAxis tickFormatter={compactRp} tick={axis} tickLine={false} axisLine={false} width={56} />
          <Tooltip formatter={(v: number) => [formatRupiah(v), 'Pendapatan']} labelStyle={{ color: '#1E293B' }} />
          <Line type="monotone" dataKey="revenue" stroke="#F59E0B" strokeWidth={3} dot={{ r: 4, fill: '#F59E0B', strokeWidth: 0 }} activeDot={{ r: 6 }} />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
