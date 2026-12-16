# Shared Components AutoCare

Lokasi: `client/src/components/shared/` · Import dari satu pintu:

```tsx
import { Button, Input, FormField, DataTable, StatusBadge, useToast } from '@/components/shared'
```

Aturan: komponen **tidak tahu data admin/customer** — semua lewat props. Warna & radius dari token di `tailwind.config.ts` (jangan hardcode hex).

## Setup sekali
1. Alias `@` → `src` (lihat `vite.config.ts` + `tsconfig.app.json`).
2. Bungkus app dengan `<ToastProvider>` di `main.tsx` (sudah ada di contoh).
3. Dependensi: `class-variance-authority clsx tailwind-merge lucide-react @radix-ui/react-dialog @radix-ui/react-alert-dialog @radix-ui/react-slot react-router-dom`.

## Ringkasan

| Komponen | Props penting | Catatan |
|---|---|---|
| `Button` | `variant` primary/accent/secondary/ghost/danger/danger-soft/link · `size` sm/md/lg/icon · `loading` · `asChild` | `accent` (oranye) khusus CTA seperti "Booking Sekarang". `asChild` agar bisa membungkus `<Link>`. |
| `Input`, `Textarea` | `invalid` · `leftIcon` · `rightAddon` | Kompatibel `register()` react-hook-form (forwardRef). |
| `Select` | `options: {value,label}[]` · `placeholder` | `<select>` native bergaya; `register()` langsung bisa. |
| `FormField` | `label` · `error` · `hint` · `required` | Bungkus **satu** input; `id`, `aria-describedby`, `invalid` otomatis. |
| `Modal` | `open` `onOpenChange` `title` `description` `footer` `size` · `variant` center/drawer | `drawer` = panel kanan seperti form paket servis di desain. Fokus & Esc ditangani Radix. |
| `ConfirmDialog` | `tone` default/danger · `confirmLabel` · `loading` · `onConfirm` (boleh async) | Untuk hapus / aksi akhir. Dialog tetap terbuka selama `loading`. |
| `DataTable<T>` | `columns` · `data` · `rowKey` · `loading` · `empty` · `onRowClick` · `footer` | Kolom: `{key, header, cell?, align?, sortable?}`. Sorting terkontrol: beri `sort` + `onSortChange` (`{key, dir}`), urutkan di server/klien. Scroll horizontal di mobile. |
| `SearchInput` | `value` `onChange` · `debounceMs`(300) | `onChange` sudah di-debounce → aman langsung memanggil API. |
| `StatusBadge` | `status` · `tone?` · `label?` · `dot?` | Otomatis warna: Menunggu/Dikerjakan/Selesai/Dibatalkan/Lunas/Belum Lunas/Aktif/Nonaktif/Stok Habis. Kode backend lain → tambah di `STATUS_TONE`. |
| `Pagination` | `page`(mulai 1) `pageSize` `total` `onPageChange` `itemLabel` | Taruh di prop `footer` DataTable. |
| `LoadingSpinner` | `label` · `center` | |
| `EmptyState` | `icon` `title` `description` `action` | |
| `useToast()` | `.success/.error/.info/.warning(title, desc?)` | Wajib di dalam `ToastProvider`. |
| `PageHeader` | `title` `description` `breadcrumbs` `actions` `badge` | |
| `StatCard` | `label` `value` `icon` `tone` `caption` `trend` `loading` | `trend` angka persen (hijau/merah otomatis). |
| `Sidebar` | `brand` `items` `top` `onLogout` `open` `onClose` | Generik: customer cukup memberi `items` sendiri. Drawer di < 1024px. |
| `Navbar` | `onMenuClick` `left` `right` `user` `hasNotification` | |

## Contoh: tabel + pencarian + paginasi + toast
```tsx
const toast = useToast()
const columns: Column<Vehicle>[] = [
  { key: 'plat', header: 'Plat', cell: (v) => <b>{v.plateNumber}</b> },
  { key: 'merek', header: 'Merek/Tipe', cell: (v) => `${v.brand} ${v.model}` },
  { key: 'status', header: 'Status', cell: (v) => <StatusBadge status={v.status} /> },
]
<SearchInput value={q} onChange={setQ} placeholder="Cari plat…" />
<DataTable columns={columns} data={items} rowKey={(v) => v.id} loading={isLoading}
  footer={<Pagination page={page} pageSize={10} total={total} onPageChange={setPage} itemLabel="kendaraan" />} />
```

## Contoh: form (react-hook-form + zod)
```tsx
const { register, handleSubmit, formState: { errors } } = useForm<V>({ resolver: zodResolver(schema) })
<FormField label="Nomor Polisi" required error={errors.plate?.message}>
  <Input {...register('plate')} />
</FormField>
<FormField label="Tahun" error={errors.year?.message}><Input type="number" {...register('year')} /></FormField>
<FormField label="Merek"><Select placeholder="Pilih" options={brands} {...register('brand')} /></FormField>
```

## Contoh: layout dengan sidebar sendiri (customer)
```tsx
<Sidebar brand={{ name: 'AutoCare', subtitle: 'Portal Pelanggan', icon: Car }}
  items={[{ label: 'Garasi Saya', to: '/garasi', icon: Car }]}
  top={<Button variant="accent" className="w-full">Booking Baru</Button>} onLogout={logout} open={open} onClose={() => setOpen(false)} />
```
Konten utama beri `lg:pl-64` (lebar sidebar 16rem).

## Util (`@/lib/utils`)
`cn()`, `formatRupiah(n)`, `formatNumber(n)`, `formatDate(d, opts?)` (locale id-ID). Axios bersama di `@/lib/api`.

## Jangan
- Jangan ubah props yang sudah dipakai (tambah prop opsional saja). Butuh perubahan perilaku → kabari pemilik komponen (Anggota 3).
- Jangan menaruh logika API di dalam komponen shared.
