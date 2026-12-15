# Kontrak API yang Dipakai Frontend Pelanggan (untuk Anggota 1)

Semua endpoint ada di `src/api/services.ts` (objek `EP`); bentuk data di `src/api/types.ts`.
Base URL: `VITE_API_URL` (default `http://localhost:5000/api`). Header: `Authorization: Bearer <token>`; token disimpan di `localStorage` key **`autocare_token`** (`TOKEN_KEY` di `src/lib/api.ts`).

**Ini ASUMSI frontend.** Cocokkan dengan Anggota 1; bila berbeda cukup ubah `services.ts` / `types.ts`.
Respons boleh `[...]`, `{ data: [...] }`, atau `{ items: [...] }`. Pesan error dibaca dari `{ message }`. JSON camelCase (seperti keluaran Prisma).
Backend **wajib memfilter** kendaraan, booking, dan invoice berdasarkan user dari JWT, memvalidasi kuota sesi, dan menghitung total biaya.

| Fitur | Method & path | Body / query | Respons yang dibaca |
|---|---|---|---|
| Login | `POST /auth/login` | `{ email, password }` | `{ token, user:{id,name,email,role} }`; 401 + `{message}` bila salah |
| Register | `POST /auth/register` | `{ name, email, phone, password }` | 201; frontend lalu memanggil login otomatis |
| Sesi saat ini | `GET /auth/me` | – | `{ id, name, email, role }` — role berisi "admin"/"mekanik" untuk admin; selain itu pelanggan |
| Kendaraan saya | `GET/POST /vehicles`, `PUT/DELETE /vehicles/:id` | `{ plateNumber, brand, model, year, type:"Motor"\|"Mobil" }` | `Vehicle` / `Vehicle[]` milik pelanggan login |
| Dashboard pelanggan | `GET /dashboard/customer` | – | `{ totalVehicles, activeBookings, completedServices, nextServiceDate?, nextServiceNote?, upcomingBookings:Booking[] }` |
| Daftar paket & layanan | `GET /service-types` | – | `ServiceType[]` (`category:"Paket"\|"Tambahan"`, `price`, `duration`, `isActive`) |
| Kuota sesi | `GET /bookings/availability` | `?date=YYYY-MM-DD` | `[{ session, capacity, booked }]` |
| Buat booking | `POST /bookings` | `{ vehicleId, serviceTypeId, additionalServiceIds?, bookingDate, session, complaint? }` | `Booking`; kuota penuh → 409 + `{message}` |
| Riwayat booking | `GET /bookings` | – | `Booking[]` milik pelanggan |
| Detail booking | `GET /bookings/:id` | – | `Booking` + `lines:[{kind,name,qty,price,subtotal}]`, `totalAmount`, `serviceNotes?` |
| Batalkan booking | `DELETE /bookings/:id` | – | – (hanya saat status `Menunggu`; selain itu tolak dengan `{message}`) |
| Invoice saya | `GET /invoices` | – | `Invoice[]` (`invoiceNumber, issuedAt, totalAmount, paymentStatus:"Belum Lunas"\|"Lunas", paymentMethod?`, `booking.lines`, `booking.vehicle`, `booking.customer`) |

Status booking: `Menunggu` → `Dikerjakan` → `Selesai`.
