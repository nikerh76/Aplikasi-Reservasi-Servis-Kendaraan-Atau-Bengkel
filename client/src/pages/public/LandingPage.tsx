import { Link } from 'react-router-dom'
import { CalendarCheck, Car, ClipboardList, Clock, ReceiptText, Wrench } from 'lucide-react'
import { Button } from '@/components/shared'
import { homeFor, useAuth } from '@/auth'

const FEATURES = [
  { icon: CalendarCheck, title: 'Booking Online', text: 'Pilih kendaraan, tanggal, dan sesi servis dari rumah.' },
  { icon: Clock, title: 'Tanpa Antre', text: 'Kuota tiap sesi dibatasi sehingga bengkel tidak menumpuk.' },
  { icon: ClipboardList, title: 'Riwayat Tercatat', text: 'Semua servis kendaraan tersimpan dan mudah dilihat kembali.' },
  { icon: ReceiptText, title: 'Invoice Transparan', text: 'Rincian paket, suku cadang, dan biaya tenaga kerja jelas.' },
]
const STEPS = ['Daftar & tambahkan kendaraan di garasi', 'Pilih paket servis, tanggal, dan sesi', 'Datang sesuai jadwal, pantau status pengerjaan', 'Terima invoice dan simpan riwayat servis']

export function LandingPage() {
  const { user } = useAuth()
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold text-navy"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-white"><Car className="h-5 w-5" /></span>AutoCare</Link>
          <nav className="flex items-center gap-2">
            {user ? <Button asChild><Link to={homeFor(user)}>Buka Dashboard</Link></Button> : <>
              <Button asChild variant="ghost"><Link to="/login">Masuk</Link></Button>
              <Button asChild><Link to="/register">Daftar</Link></Button></>}
          </nav>
        </div>
      </header>

      <section className="bg-navy text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="mb-3 inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-accent">Reservasi Servis Kendaraan</p>
            <h1 className="text-4xl font-bold leading-tight sm:text-5xl">Servis Kendaraan Lebih Mudah, <span className="text-accent">Tanpa Antre.</span></h1>
            <p className="mt-4 max-w-lg text-slate-300">Pesan jadwal servis motor secara online, pilih sesi yang pas, dan pantau status pengerjaan kapan saja.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="accent" size="lg"><Link to={user ? '/app/booking' : '/register'}>Booking Sekarang</Link></Button>
              {!user && <Button asChild size="lg" variant="secondary"><Link to="/login">Masuk</Link></Button>}
            </div>
          </div>
          <div className="hidden justify-center lg:flex" aria-hidden>
            <div className="flex h-64 w-64 items-center justify-center rounded-full bg-brand/20"><Wrench className="h-28 w-28 text-accent" /></div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-center text-2xl font-bold">Kenapa AutoCare?</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-card border border-line bg-white p-5">
              <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand"><f.icon className="h-5 w-5" /></span>
              <h3 className="font-semibold">{f.title}</h3><p className="mt-1 text-sm text-ink-muted">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-center text-2xl font-bold">Cara Kerja</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s} className="flex gap-3 rounded-card border border-line bg-canvas p-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent font-bold text-navy">{i + 1}</span>
                <p className="text-sm">{s}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer className="bg-navy py-6 text-center text-xs text-slate-400">© {new Date().getFullYear()} AutoCare — Servis Kendaraan Lebih Mudah, Tanpa Antre.</footer>
    </div>
  )
}
