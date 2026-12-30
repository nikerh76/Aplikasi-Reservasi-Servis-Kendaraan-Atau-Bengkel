# Usulan Kontrak API Sisi Admin (untuk Anggota 1)

Dibuat oleh Anggota 3 (frontend admin). Ini **usulan**; bila backend berbeda, cukup ubah `src/pages/admin/_shared/adminApi.ts` dan `types.ts`.
Aturan umum sama dengan `API-KONTRAK-PELANGGAN.md`: header `Authorization: Bearer <token>`, JSON camelCase, error `{ "message": "..." }`, respons boleh dibungkus `{ data }`.
Semua endpoint di bawah **hanya untuk role admin** (selain admin → 403).

## Tahap 4 — Dashboard
`GET /dashboard/admin`

```json
{
  "totalCustomers": 5, "totalVehicles": 4,
  "bookingsToday": 3, "pendingBookings": 2, "inProgressBookings": 2, "completedBookings": 24,
  "revenueThisMonth": 1465000, "totalRevenue": 5910000,
  "monthly": [ { "month": "2026-07", "bookings": 1, "revenue": 150000 } ],
  "recentBookings": [ { "id": 28, "code": "BK-0028", "status": "Menunggu", "bookingDate": "2026-12-30", "session": "15:00 - 17:00",
                        "customer": { "id": 6, "name": "Fajar Nugroho" }, "vehicle": { "id": 4, "plateNumber": "B 3456 DEF", "brand": "Honda", "model": "Vario 125" },
                        "servicePackage": { "id": 1, "name": "Servis Berkala" }, "totalAmount": 150000 } ]
}
```
- `monthly`: tepat 6 bulan terakhir (termasuk yang 0), urut lama → baru. `revenue` hanya dari booking berstatus **Selesai**.
- `recentBookings`: maksimal 8, terbaru dulu; bentuk sama dengan item `GET /bookings`.
- Semua angka dihitung di backend dari database (bukan data statis).

## Akan ditambahkan di tahap berikutnya
Jadwal (`GET /bookings?date=`), update status & detail (`PUT /bookings/:id/status`, `POST /bookings/:id/details`), pelanggan, layanan, suku cadang, invoice, laporan, pengaturan bengkel. Daftar endpoint yang belum ada di rencana awal: daftar pelanggan + kendaraan + riwayat, daftar invoice + ubah status bayar, laporan, pengaturan bengkel & sesi.
