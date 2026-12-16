import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { CalendarCheck, Car, Clock, Plus, Receipt, Trash2, Wrench } from 'lucide-react'
import {
  Button, ConfirmDialog, DataTable, EmptyState, FormField, Input, LoadingSpinner, Modal, PageHeader, Pagination,
  SearchInput, Select, StatCard, StatusBadge, Textarea, useToast, type Column, type SortState,
} from '@/components/shared'
import { formatRupiah } from '@/lib/utils'

interface Row { id: string; pelanggan: string; kendaraan: string; paket: string; status: string; total: number }
const ROWS: Row[] = [
  { id: 'BK-001', pelanggan: 'Ahmad Wijaya', kendaraan: 'B 1234 ABC', paket: 'Servis Berkala 40.000 km', status: 'Dikerjakan', total: 1248750 },
  { id: 'BK-002', pelanggan: 'Siti Rahmawati', kendaraan: 'B 5678 XYZ', paket: 'Ganti Oli & Filter', status: 'Menunggu', total: 450000 },
  { id: 'BK-003', pelanggan: 'Bambang S.', kendaraan: 'D 9012 KLM', paket: 'Tune Up & Cek Rem', status: 'Selesai', total: 850000 },
  { id: 'BK-004', pelanggan: 'Fajar Nugroho', kendaraan: 'B 2468 JKL', paket: 'Ganti Oli & Cek Aki', status: 'Dibatalkan', total: 0 },
]

const schema = z.object({
  nama: z.string().min(3, 'Minimal 3 karakter'),
  kategori: z.string().min(1, 'Pilih kategori'),
  harga: z.coerce.number().positive('Harus lebih dari 0'),
  catatan: z.string().optional(),
})
type FormValues = z.infer<typeof schema>

/** Halaman uji untuk semua shared component. Hanya untuk development — jangan masuk menu. */
export function ComponentShowcasePage() {
  const toast = useToast()
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<SortState | null>(null)
  const [modal, setModal] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema) as never })

  const columns: Column<Row>[] = [
    { key: 'id', header: 'ID Booking', cell: (r) => <span className="font-medium text-brand">{r.id}</span> },
    { key: 'pelanggan', header: 'Pelanggan', sortable: true },
    { key: 'kendaraan', header: 'Kendaraan', cell: (r) => <span className="tabular rounded bg-navy px-2 py-0.5 text-xs font-semibold text-white">{r.kendaraan}</span> },
    { key: 'paket', header: 'Paket Servis' },
    { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
    { key: 'total', header: 'Total', align: 'right', sortable: true, cell: (r) => <span className="tabular">{formatRupiah(r.total)}</span> },
  ]
  const rows = ROWS.filter((r) => `${r.id} ${r.pelanggan} ${r.kendaraan}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => !sort ? 0 : (sort.dir === 'asc' ? 1 : -1) * String((a as never)[sort.key] ?? '').localeCompare(String((b as never)[sort.key] ?? ''), 'id', { numeric: true }))

  return (
    <>
      <PageHeader title="Komponen Shared" description="Halaman uji (dev). Semua komponen di components/shared." breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Komponen' }]}
        actions={<><Button variant="secondary" onClick={() => setDrawer(true)}>Drawer</Button><Button onClick={() => setModal(true)}><Plus className="h-4 w-4" />Modal</Button></>} />

      <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Booking Hari Ini" value={18} icon={CalendarCheck} trend={12} caption="dari kemarin" />
        <StatCard label="Sedang Dikerjakan" value={6} icon={Wrench} caption="6 dari 8 stall aktif" />
        <StatCard label="Menunggu Antrean" value={4} icon={Clock} tone="accent" caption="Estimasi tunggu 15 mnt" />
        <StatCard label="Pendapatan Hari Ini" value={formatRupiah(8450000)} icon={Receipt} tone="success" loading={false} />
      </section>

      <section className="mb-6 rounded-card border border-line bg-white p-5">
        <h2 className="mb-3 text-sm font-semibold">Button & Badge</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button>Primary</Button><Button variant="accent">Booking Sekarang</Button><Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button><Button variant="danger-soft"><Trash2 className="h-4 w-4" />Hapus</Button><Button loading>Menyimpan</Button><Button disabled>Disabled</Button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {['Menunggu', 'Dikerjakan', 'Selesai', 'Dibatalkan', 'Lunas', 'Belum Lunas', 'Aktif', 'Nonaktif', 'Stok Habis'].map((s) => <StatusBadge key={s} status={s} dot />)}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => toast.success('Berhasil', 'Status booking diperbarui.')}>Toast sukses</Button>
          <Button size="sm" variant="secondary" onClick={() => toast.error('Gagal menyimpan', 'Server tidak merespons.')}>Toast error</Button>
          <Button size="sm" variant="secondary" onClick={() => toast.warning('Stok menipis')}>Toast warning</Button>
          <Button size="sm" variant="secondary" onClick={() => setConfirm(true)}>Konfirmasi hapus</Button>
        </div>
      </section>

      <section className="mb-6 space-y-3">
        <div className="flex flex-wrap items-center gap-3"><SearchInput value={q} onChange={setQ} placeholder="Cari ID booking, pelanggan, plat…" /><LoadingSpinner /></div>
        <DataTable columns={columns} data={rows} rowKey={(r) => r.id} sort={sort} onSortChange={setSort}
          footer={<Pagination page={page} pageSize={4} total={26} onPageChange={setPage} itemLabel="booking" />} />
        <DataTable columns={columns} data={[]} rowKey={(r) => r.id} empty={<EmptyState icon={Car} title="Belum ada booking" description="Booking baru akan tampil di sini." action={<Button size="sm"><Plus className="h-4 w-4" />Booking Baru</Button>} />} />
      </section>

      <Modal open={modal} onOpenChange={setModal} title="Form contoh" description="react-hook-form + zod + FormField"
        footer={<><Button variant="secondary" onClick={() => setModal(false)}>Batal</Button><Button form="demo-form" type="submit">Simpan</Button></>}>
        <form id="demo-form" className="space-y-4" onSubmit={handleSubmit((v) => { toast.success('Tersimpan', v.nama); setModal(false) })}>
          <FormField label="Nama Paket" required error={errors.nama?.message}><Input placeholder="Servis Berkala 10.000 km" {...register('nama')} /></FormField>
          <FormField label="Kategori" required error={errors.kategori?.message}>
            <Select placeholder="Pilih kategori" options={[{ value: 'berkala', label: 'Servis Berkala' }, { value: 'mesin', label: 'Mesin & Kelistrikan' }]} {...register('kategori')} />
          </FormField>
          <FormField label="Harga" required error={errors.harga?.message} hint="Dalam rupiah"><Input type="number" rightAddon="Rp" {...register('harga')} /></FormField>
          <FormField label="Catatan"><Textarea {...register('catatan')} /></FormField>
        </form>
      </Modal>
      <Modal open={drawer} onOpenChange={setDrawer} variant="drawer" title="Tambah / Edit Paket Servis" description="Panel samping seperti desain Stitch">
        <p className="text-sm text-ink-muted">Isi form di sini.</p>
      </Modal>
      <ConfirmDialog open={confirm} onOpenChange={setConfirm} tone="danger" title="Hapus paket servis?" description="Paket yang sudah dipakai booking sebaiknya dinonaktifkan, bukan dihapus."
        confirmLabel="Ya, hapus" onConfirm={() => { setConfirm(false); toast.success('Paket dihapus') }} />
    </>
  )
}
