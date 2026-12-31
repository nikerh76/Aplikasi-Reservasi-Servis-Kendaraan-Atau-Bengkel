# AutoCare — Server (Express + TypeScript + Prisma + MySQL)

## Prasyarat
- Node.js 20+
- MySQL (mis. Laragon). Buat database kosong bernama `autocare`.

## Menjalankan
```bash
cd server
npm install              # otomatis menjalankan `prisma generate`
cp .env.example .env     # lalu isi DATABASE_URL & JWT_SECRET (min. 16 karakter)
npm run db:migrate       # = prisma migrate dev  (membuat tabel + folder prisma/migrations)
npm run db:seed          # admin, sesi, layanan, suku cadang, data demo
npm run dev              # http://localhost:5000/api
```
Cek: `GET http://localhost:5000/api/health` → `{"status":"ok"}`.

**Akun awal**
| Peran | Email | Password |
|---|---|---|
| Admin | `admin@autocare.com` | `Admin123!` (ubah lewat `ADMIN_EMAIL` / `ADMIN_PASSWORD` di `.env` sebelum seed) |
| Demo pelanggan | `budi@demo.test` | `Demo12345!` |

Tanpa data demo: `SEED_DEMO=false npm run db:seed`. Ganti password admin sebelum dipakai sungguhan.

## Skrip
`dev` · `build`/`typecheck` · `test` (logika murni, tanpa DB) · `db:migrate` · `db:deploy` · `db:seed` · `db:reset`

## Aturan penting
- **Tagihan dihitung di server**: Total = paket + layanan tambahan + suku cadang + biaya tenaga kerja (harga diambil dari DB, bukan dari klien).
- **Kuota sesi** divalidasi di backend di dalam transaksi dengan `SELECT ... FOR UPDATE` pada baris sesi → booking bersamaan tidak bisa melampaui kapasitas. Booking `Dibatalkan` tidak dihitung. Penuh → HTTP 409. Hari tutup → kapasitas 0.
- Status: `Menunggu → Dikerjakan → Selesai`; `Dibatalkan` dari Menunggu/Dikerjakan (stok suku cadang dikembalikan). Invoice dibuat otomatis saat `Selesai`.
- Customer hanya bisa mengakses data miliknya (booking milik orang lain → 404). Endpoint admin dilindungi `adminOnly`.
- Password di-hash (bcryptjs); JWT di header `Authorization: Bearer <token>`.

## Endpoint (prefix `/api`)
| Area | Endpoint |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET/PUT /auth/me`, `PUT /auth/password` |
| Kendaraan | `GET/POST /vehicles`, `GET/PUT/DELETE /vehicles/:id` (`?q=plat&brand=`) |
| Layanan | `/service-types` (alias `/services`): GET (customer: hanya aktif), POST/PUT/DELETE admin |
| Suku cadang (admin) | `GET/POST /spare-parts`, `PUT/DELETE /spare-parts/:id`, `PATCH /spare-parts/:id/stock` `{delta}` atau `{stock}` |
| Booking | `GET /bookings/availability?date=`, `GET/POST /bookings`, `GET/DELETE /bookings/:id`; admin: `PUT /bookings/:id`, `PUT /bookings/:id/status`, `POST /bookings/:id/details`, `DELETE /bookings/:id/details/:lineId`; `GET /bookings/:id/invoice` |
| Invoice | `GET /invoices`, `GET /invoices/:id`, `PUT /invoices/:id/payment` (admin) |
| Dashboard | `GET /dashboard/customer`, `GET /dashboard/admin` |
| Pelanggan (admin) | `GET /customers`, `GET/PUT /customers/:id` |
| Pengaturan (admin) | `GET /settings`, `PUT /settings/workshop`, `PUT /settings/operating-hours`, `POST/PUT/DELETE /settings/sessions` |
| Laporan (admin) | `GET /reports?from=&to=` |

Kontrak detail: `client/docs/API-KONTRAK-PELANGGAN.md` dan `client/docs/API-KONTRAK-ADMIN.md`.
