# AutoCare - Aplikasi Reservasi Servis Kendaraan / Bengkel

Tugas Besar Praktikum Pemrograman Web.

Aplikasi web untuk memesan jadwal servis kendaraan secara online, supaya pelanggan tidak perlu mengantre
dan riwayat servis kendaraan tercatat dengan baik.

## Pembagian Tugas
| Anggota | Bagian |
|---|---|
| Anggota 1 | Backend dan database (Express, MySQL, Prisma, autentikasi, REST API) |
| Anggota 2 (Hilma) | Frontend pelanggan: landing page, login dan register, dashboard, garasi dan CRUD kendaraan, booking servis, riwayat, detail booking, invoice |
| Anggota 3 | Frontend admin dan UI/UX: komponen shared, layout admin, halaman admin |

## Teknologi Frontend
React, Vite, TypeScript, Tailwind CSS, React Router, Axios, React Hook Form, Zod, jsPDF.

## Menjalankan Frontend
```bash
cd client
npm install
cp .env.example .env     # isi VITE_API_URL, default http://localhost:5000/api
npm run dev              # http://localhost:5173
```

Belum ada backend? Jalankan mock API di terminal lain:
```bash
npm run mock
```
Akun uji: pelanggan `hilma@demo.com` / `hilma123`, admin `admin@autocare.com` / `admin123`.

## Dokumentasi
- `client/docs/CUSTOMER-FRONTEND.md` - frontend pelanggan
- `client/docs/API-KONTRAK-PELANGGAN.md` - endpoint API yang dipakai frontend
- `client/src/components/shared/README.md` - komponen shared