import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Bike, Car, Pencil, Plus, Trash2 } from 'lucide-react'
import { z } from 'zod'
import { Button, ConfirmDialog, EmptyState, FormField, Input, LoadingSpinner, Modal, PageHeader, Select, useToast } from '@/components/shared'
import { ErrorNotice } from '@/components/customer'
import { getErrorMessage } from '@/lib/api'
import { vehicleApi } from '@/api/services'
import { useAsync } from '@/api/hooks'
import type { Vehicle } from '@/api/types'

const thisYear = new Date().getFullYear()
const schema = z.object({
  plateNumber: z.string().min(3, 'Plat nomor wajib diisi').max(12, 'Plat terlalu panjang'),
  brand: z.string().min(2, 'Merek wajib diisi'),
  model: z.string().min(1, 'Model wajib diisi'),
  year: z.number({ message: 'Isi tahun' }).int().min(1980, 'Tahun tidak valid').max(thisYear + 1, 'Tahun tidak valid'),
  type: z.string(),
})
type Values = z.infer<typeof schema>
const EMPTY: Values = { plateNumber: '', brand: '', model: '', year: thisYear, type: 'Motor' }
const TYPES = ['Motor', 'Mobil'].map((v) => ({ value: v, label: v }))

export function GaragePage() {
  const toast = useToast()
  const { data, loading, error, reload } = useAsync(() => vehicleApi.list())
  const [editing, setEditing] = useState<Vehicle | null | 'new'>(null)
  const [deleting, setDeleting] = useState<Vehicle | null>(null)
  const target = editing && editing !== 'new' ? editing : null

  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: EMPTY })
  useEffect(() => {
    if (!editing) return
    form.reset(target ? { plateNumber: target.plateNumber, brand: target.brand, model: target.model, year: target.year ?? thisYear, type: target.type ?? 'Motor' } : EMPTY)
  }, [editing]) // eslint-disable-line react-hooks/exhaustive-deps

  const submit = form.handleSubmit(async (v) => {
    const body = { ...v, plateNumber: v.plateNumber.toUpperCase().trim() }
    try {
      if (target) await vehicleApi.update(target.id, body); else await vehicleApi.create(body)
      toast.success(target ? 'Kendaraan diperbarui' : 'Kendaraan ditambahkan'); setEditing(null); reload()
    } catch (e) { toast.error('Gagal menyimpan', getErrorMessage(e)) }
  })
  async function remove() {
    if (!deleting) return
    try { await vehicleApi.remove(deleting.id); toast.success('Kendaraan dihapus'); reload() }
    catch (e) { toast.error('Gagal menghapus', getErrorMessage(e)); throw e }
  }
  const e = form.formState.errors
  const vehicles = data ?? []

  return (
    <>
      <PageHeader title="Garasi Saya" description="Kendaraan yang terdaftar untuk reservasi servis."
        actions={<Button onClick={() => setEditing('new')}><Plus className="h-4 w-4" />Tambah Kendaraan</Button>} />
      {error && <div className="mb-4"><ErrorNotice message={error} onRetry={reload} /></div>}
      {loading ? <LoadingSpinner center /> : vehicles.length === 0 ? (
        <div className="rounded-card border border-line bg-white"><EmptyState icon={Car} title="Garasi masih kosong" description="Tambahkan kendaraan pertamamu untuk mulai booking servis."
          action={<Button onClick={() => setEditing('new')}><Plus className="h-4 w-4" />Tambah Kendaraan</Button>} /></div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {vehicles.map((v) => {
            const Icon = v.type === 'Mobil' ? Car : Bike
            return (
              <article key={v.id} className="rounded-card border border-line bg-white p-5">
                <div className="flex items-start justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-50 text-brand"><Icon className="h-6 w-6" /></span>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" aria-label={`Ubah ${v.plateNumber}`} onClick={() => setEditing(v)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" aria-label={`Hapus ${v.plateNumber}`} onClick={() => setDeleting(v)}><Trash2 className="h-4 w-4 text-danger" /></Button>
                  </div>
                </div>
                <p className="mt-3 inline-block rounded border border-line-strong bg-canvas px-2 py-0.5 text-sm font-bold tracking-wider text-ink">{v.plateNumber}</p>
                <h2 className="mt-2 font-semibold text-ink">{v.brand} {v.model}</h2>
                <p className="text-sm text-ink-muted">{v.type ?? 'Motor'}{v.year ? ` · ${v.year}` : ''}</p>
              </article>
            )
          })}
        </div>
      )}

      <Modal open={!!editing} onOpenChange={(o) => !o && setEditing(null)} title={target ? 'Ubah Kendaraan' : 'Tambah Kendaraan'}
        footer={<><Button variant="secondary" onClick={() => setEditing(null)}>Batal</Button><Button loading={form.formState.isSubmitting} onClick={submit}>Simpan</Button></>}>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <FormField label="Plat nomor" required error={e.plateNumber?.message}><Input placeholder="D 1234 AB" className="uppercase" {...form.register('plateNumber')} /></FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Merek" required error={e.brand?.message}><Input placeholder="Honda" {...form.register('brand')} /></FormField>
            <FormField label="Model" required error={e.model?.message}><Input placeholder="Beat" {...form.register('model')} /></FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Tahun" required error={e.year?.message}><Input type="number" {...form.register('year', { valueAsNumber: true })} /></FormField>
            <FormField label="Jenis"><Select options={TYPES} {...form.register('type')} /></FormField>
          </div>
          <button type="submit" className="hidden" />
        </form>
      </Modal>
      <ConfirmDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} tone="danger" title={`Hapus ${deleting?.plateNumber ?? 'kendaraan'}?`}
        description="Kendaraan yang masih punya booking aktif mungkin tidak dapat dihapus." confirmLabel="Ya, hapus" onConfirm={remove} />
    </>
  )
}
