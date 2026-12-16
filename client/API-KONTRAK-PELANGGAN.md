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
- Folder admin (`pages/admin/`, `layouts/admin/`, `components/admin/`) **tidak diubah**. Pelanggan tidak mengimpor apa pun dari sana (hanya `auth/AdminShell.tsx` yang memakai `AdminLayout` sebagai jembatan).
- Blok `/admin` di `App.tsx` kini dibungkus `<ProtectedRoute role="admin" />`; user & tombol Keluar di `AdminLayout` berisi data login asli lewat `<AdminShell />`. Anak rute admin tidak diubah — Anggota 3 cukup mengganti `PlaceholderPage` dengan halaman aslinya.
- Satu-satunya file bersama yang disentuh: `src/lib/api.ts` (hanya menambah `export const TOKEN_KEY`), `src/main.tsx` (membungkus `<AuthProvider>`), dan `src/App.tsx` (rute publik + `/app`; blok `/admin` dibiarkan seperti di `feature/admin-frontend`).
- `src/api/` sengaja terpisah dari `pages/admin/_shared/` milik Anggota 3 agar tidak bentrok. Bila nanti ingin disatukan, cukup satukan `types.ts` dan `services.ts`.
- `ProtectedRoute role="admin"` sudah tersedia di `@/auth` untuk dipakai Anggota 3 saat backend siap.

## Catatan perilaku
- Sesi yang penuh tidak bisa dipilih; bila backend menolak (kuota berubah) tampil pesan error dan kuota dimuat ulang.
- Total tagihan tidak dihitung di frontend, hanya menampilkan `totalAmount` dari backend.
- Tidak ada data statis: semua data dari API; saat gagal tampil `ErrorNotice` dengan tombol "Coba lagi".
- Endpoint yang dipakai: lihat `API-KONTRAK-PELANGGAN.md`.

## Menjalankan tanpa backend (mock API)
Backend (Anggota 1) belum tersedia, jadi ada mock API dev-only di `client/mock-api/server.mjs` (tanpa dependensi, data di memori).
```bash
cd client && npm install
npm run mock   # terminal 1 → http://localhost:5000/api
npm run dev    # terminal 2 → http://localhost:5173
```
Akun uji: pelanggan `hilma@demo.com / hilma123`, admin `admin@autocare.com / admin123`.
Mock mengikuti `API-KONTRAK-PELANGGAN.md` (termasuk kuota sesi → 409 bila penuh, filter data per user dari token). Setelah backend asli siap, cukup berhenti menjalankan mock; kode frontend tidak berubah. Jika bentuk respons backend berbeda, ubah `src/api/services.ts` dan `src/api/types.ts`.

## Penanganan sesi
- Token di `localStorage` key `autocare_token` (sama dengan yang dipakai Anggota 3 di `lib/api.ts`).
- Respons 401 saat sesi berjalan → otomatis keluar dan diarahkan ke `/login`. Gangguan jaringan saat memuat ulang halaman tidak menghapus token.
