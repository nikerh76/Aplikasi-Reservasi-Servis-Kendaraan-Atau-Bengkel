# Tahap 1 — Analisis Desain Google Stitch (AutoCare)

Sumber: `stitch_autocare_service_reservation_system.zip` (21 layar + `DESIGN.md`). Admin: 9 layar. Customer/landing/login: 12 layar (di luar tanggung jawab Anggota 3, tapi token sama).

## Layar admin → rute → tahap
| Layar Stitch | Rute | Tahap |
|---|---|---|
| admin_dashboard_kepala_mekanik | `/admin` | 4 |
| jadwal_bengkel_hari_ini_admin | `/admin/jadwal` | 5 |
| manajemen_booking_admin | `/admin/booking` | 6 |
| detail_booking_pengerjaan_admin | `/admin/booking/:id` | 6 |
| manajemen_pelanggan_admin | `/admin/pelanggan` | 7 |
| manajemen_layanan_paket_servis_admin | `/admin/layanan` | 8 |
| manajemen_suku_cadang_admin | `/admin/suku-cadang` | 9 |
| manajemen_invoice_admin | `/admin/invoice` | 10 |
| laporan_statistik_admin | `/admin/laporan` | 10 |
| pengaturan_bengkel_admin | `/admin/pengaturan` | 11 |

## Token yang dipakai
Warna mengikuti instruksi project (sama dengan bagian "Colors" DESIGN.md): Navy `#172554`, Blue `#2563EB`, Orange `#F59E0B`, Background `#F8FAFC`, Text `#1E293B`, border `#E2E8F0`, input `#CBD5E1`, muted `#64748B`/`#94A3B8`.
Status: Menunggu `#FEF3C7/#D97706` · Dikerjakan `#DBEAFE/#2563EB` · Selesai `#D1FAE5/#059669`.
Font Inter; body 14px; label tabel 11–12px uppercase semibold; angka pakai tabular-nums. Radius: kontrol 8px, kartu 12px, badge pill. Kartu: putih + border 1px (bukan shadow); shadow hanya untuk modal/toast/dropdown.
Layout: sidebar navy tetap (≥1024px), di bawahnya drawer. Margin & gutter 24px (16px di mobile).

## Pola berulang → komponen shared
Sidebar/Navbar, PageHeader (judul + aksi kanan), StatCard (label uppercase + ikon + angka), tabel (header `#F8FAFC`), tab/chip filter status, badge status, progress bar kapasitas sesi, drawer form (Paket Servis), konfirmasi hapus, toast.

## Ketidakkonsistenan di desain Stitch (keputusan saya)
1. **Menu sidebar beda-beda tiap layar** (mis. "Antrean Bengkel", "Daftar Mekanik", "Mekanik & Stall", "Kapasitas Stall", "Tim Mekanik"; layar Invoice & Pengaturan bahkan memakai menu *customer*: Garasi Saya, Booking Servis). → Dipakai satu menu seragam sesuai daftar halaman di instruksi: Dashboard, Jadwal Hari Ini, Manajemen Booking, Pelanggan, Layanan, Suku Cadang, Invoice, Laporan, Pengaturan Bengkel.
2. `DESIGN.md` punya dua palet (token Material: primary `#004ac6`, dan palet brand `#2563EB`). → Dipakai palet brand/instruksi.
3. Layar Suku Cadang & Laporan ter-render dengan font serif (fallback) dan tabel suku cadang tanpa baris. → Font tetap Inter; isi tabel dirancang sendiri mengikuti pola tabel lain.
4. Layar Dashboard memakai istilah "Kepala Mekanik", layar lain "Admin & Kepala Mekanik". → Label brand: "Admin & Kepala Mekanik".
5. Desain hanya desktop. → Responsif (tabel scroll horizontal, kartu menumpuk, sidebar drawer).

## Fitur di desain yang TIDAK ada di instruksi/API (perlu keputusan tim)
| Fitur di desain | Dampak | Usulan |
|---|---|---|
| Tombol **Tambah Walk-In** | butuh endpoint buat booking oleh admin | tunda / tanya Anggota 1 |
| **Penugasan mekanik** per booking, daftar **Mekanik**, **Stall/bay** | butuh entitas mekanik (tidak ada di data utama: users, vehicles, service_types, bookings, booking_details) | tanya: mekanik = `users` ber-role? |
| **Kategori** paket servis, **PPN 11%**, **kepuasan pelanggan/rating**, **performa mekanik**, **utilisasi stall** | field/agregasi tambahan | tampilkan hanya bila API menyediakan; sisanya disembunyikan |
| **Checklist item pengerjaan** (centang per item) | butuh status per item di `booking_details` | tanya Anggota 1 |
| **Cetak SPK**, **Ekspor** CSV/PDF | fitur ekstra | Tahap 10: cetak invoice via `window.print()`; ekspor opsional |
| Metode pembayaran, tombol **Tandai Lunas** | field + endpoint ubah status bayar | minta di dokumentasi API |

## Celah endpoint (dari daftar di instruksi)
Belum ada untuk: daftar/detail **pelanggan** + kendaraan + riwayat, daftar **invoice** & ubah status bayar, **laporan** (pendapatan, paket terpopuler, bulanan), **pengaturan bengkel** (profil, jam operasional, sesi, kapasitas), daftar **mekanik**. Perlu dikonfirmasi ke Anggota 1 sebelum Tahap 7, 10, 11. Struktur response dashboard `/dashboard/admin` juga harus dicocokkan dengan 10 metrik di instruksi.

## Pembaruan: instruksi induk project (spesifikasi lengkap)
Setelah membaca instruksi induk, keputusan di atas diperbarui:
- **Mekanik, stall, checklist per item, rating, Tambah Walk-In, Ekspor, Cetak SPK tidak ada di spesifikasi** → tidak dibangun. Penugasan mekanik di tabel/halaman detail disembunyikan.
- **Invoice** memakai `jsPDF` (cetak + unduh PDF); dependensi `jspdf`, `jspdf-autotable`, `date-fns` sudah ditambahkan.
- Admin juga harus **mengelola akun pelanggan** (bukan hanya melihat) dan catatan perbaikan (`service_records`), layanan tambahan, suku cadang terpakai, biaya tenaga kerja. Total = paket + layanan tambahan + suku cadang + tenaga kerja, **dihitung backend**; frontend hanya menampilkan.
- Endpoint tambahan dari spesifikasi: `GET /bookings/availability`, `PUT /bookings/:id`, `DELETE /bookings/:id`, `GET /dashboard/customer`. Pengaturan bengkel dan sesi: tabel `workshop_settings` / `workshop_sessions` (endpoint belum disebut → tetap harus diminta).
- Tabel wajib "search, sorting, filtering" → `DataTable` kini mendukung sorting.
- Perbedaan tagline: instruksi Anggota 3 "Servis Kendaraan Lebih Mudah, Tanpa Antre." vs induk "Smart Vehicle Maintenance, Without the Waiting." Perlu disepakati tim; saat ini belum dipakai di UI admin.
