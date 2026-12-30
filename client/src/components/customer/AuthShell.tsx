import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Car, CheckCircle2 } from 'lucide-react'

const POINTS = ['Booking servis kapan saja, tanpa antre', 'Pilih tanggal & sesi sesuai jadwalmu', 'Riwayat servis dan invoice tercatat rapi']

/** Kerangka halaman Login / Register: panel navy + kartu form. */
export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-navy p-10 text-white lg:flex">
        <Link to="/" className="flex items-center gap-3 text-xl font-bold"><span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand"><Car className="h-5 w-5" /></span>AutoCare</Link>
        <div>
          <h2 className="max-w-md text-3xl font-bold leading-tight">Servis Kendaraan Lebih Mudah, Tanpa Antre.</h2>
          <ul className="mt-6 space-y-3 text-sm text-slate-200">
            {POINTS.map((p) => <li key={p} className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-accent" />{p}</li>)}
          </ul>
        </div>
        <p className="text-xs text-slate-400">© {new Date().getFullYear()} AutoCare</p>
      </aside>
      <main className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-6 flex items-center gap-2 text-lg font-bold text-navy lg:hidden"><Car className="h-5 w-5 text-brand" />AutoCare</Link>
          <div className="rounded-card border border-line bg-white p-6 sm:p-8">
            <h1 className="text-2xl font-bold text-ink">{title}</h1>
            <p className="mb-6 mt-1 text-sm text-ink-muted">{subtitle}</p>
            {children}
          </div>
          <p className="mt-4 text-center text-sm text-ink-muted">{footer}</p>
        </div>
      </main>
    </div>
  )
}
