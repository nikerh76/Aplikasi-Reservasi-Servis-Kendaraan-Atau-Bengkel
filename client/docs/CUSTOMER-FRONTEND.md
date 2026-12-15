# Frontend Pelanggan & Halaman Publik (bagian Anggota 2)

| Fitur | Rute | File |
|---|---|---|
| Landing page | `/` | `pages/public/LandingPage.tsx` |
| Login / Register | `/login`, `/register` | `pages/public/LoginPage.tsx`, `RegisterPage.tsx`, `components/customer/AuthShell.tsx` |
| Dashboard pelanggan | `/app` | `pages/customer/CustomerDashboardPage.tsx` |
| Garasi + CRUD kendaraan | `/app/garasi` | `GaragePage.tsx` |
| Form booking (kendaraan, paket, layanan tambahan, tanggal, sesi + kuota, keluhan) | `/app/booking` | `BookingNewPage.tsx` |
| Riwayat servis | `/app/riwayat` | `HistoryPage.tsx` |
| Detail booking (progres status, rincian biaya, batalkan saat Menunggu) | `/app/riwayat/:id` | `CustomerBookingDetailPage.tsx` |
| Invoice pelanggan (lihat + unduh PDF) | `/app/invoice` | `CustomerInvoicesPage.tsx` |
| Layout | – | `layouts/customer/` |
| Auth (token `autocare_token`, pulihkan sesi via `/auth/me`) + `ProtectedRoute` | – | `src/auth/` |
| Lapisan API pelanggan | – | `src/api/` (types, services, hooks, format, invoicePdf) |
| Komponen kecil pelanggan | – | `components/customer/` (ErrorNotice, StatusTabs, CapacityBar, AuthShell) |

## Batas dengan bagian Anggota 3 (admin)
- Folder admin (`pages/admin/`, `layouts/admin/`, `components/admin/`) **tidak diubah**. Pelanggan tidak mengimpor apa pun dari sana.
- Satu-satunya file bersama yang disentuh: `src/lib/api.ts` (hanya menambah `export const TOKEN_KEY`), `src/main.tsx` (membungkus `<AuthProvider>`), dan `src/App.tsx` (rute publik + `/app`; blok `/admin` dibiarkan seperti di `feature/admin-frontend`).
- `src/api/` sengaja terpisah dari `pages/admin/_shared/` milik Anggota 3 agar tidak bentrok. Bila nanti ingin disatukan, cukup satukan `types.ts` dan `services.ts`.
- `ProtectedRoute role="admin"` sudah tersedia di `@/auth` untuk dipakai Anggota 3 saat backend siap.

## Catatan perilaku
- Sesi yang penuh tidak bisa dipilih; bila backend menolak (kuota berubah) tampil pesan error dan kuota dimuat ulang.
- Total tagihan tidak dihitung di frontend, hanya menampilkan `totalAmount` dari backend.
- Tidak ada data statis: semua data dari API; saat gagal tampil `ErrorNotice` dengan tombol "Coba lagi".
- Endpoint yang dipakai: lihat `API-KONTRAK-PELANGGAN.md`.
