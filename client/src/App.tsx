import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminShell, ProtectedRoute } from '@/auth'
import { LandingPage } from '@/pages/public/LandingPage'
import { LoginPage } from '@/pages/public/LoginPage'
import { RegisterPage } from '@/pages/public/RegisterPage'
import { customerRoutes } from '@/pages/customer/customerRoutes'
import { PlaceholderPage } from '@/pages/admin/PlaceholderPage'
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage'
import { ComponentShowcasePage } from '@/pages/admin/ComponentShowcasePage'

/**
 * Router utama AutoCare.
 *  - Publik    : /, /login, /register              (Anggota 2)
 *  - Pelanggan : /app/*  (ProtectedRoute customer)  (Anggota 2)
 *  - Admin     : /admin/* (ProtectedRoute admin). Daftar anak rute = blok milik Anggota 3, tidak diubah;
 *    hanya dibungkus ProtectedRoute dan AdminLayout diberi user/logout asli lewat <AdminShell />.
 */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute role="customer" />}>{customerRoutes()}</Route>

      {/* ===== Admin (Anggota 3) — anak rute sama seperti di feature/admin-frontend ===== */}
      <Route element={<ProtectedRoute role="admin" />}>
      <Route path="/admin" element={<AdminShell />}>
        <Route index element={<AdminDashboardPage />} />
        <Route path="jadwal" element={<PlaceholderPage title="Jadwal Bengkel Hari Ini" stage="Tahap 5" />} />
        <Route path="booking" element={<PlaceholderPage title="Manajemen Booking" stage="Tahap 6" />} />
        <Route path="pelanggan" element={<PlaceholderPage title="Manajemen Pelanggan" stage="Tahap 7" />} />
        <Route path="layanan" element={<PlaceholderPage title="Manajemen Layanan" stage="Tahap 8" />} />
        <Route path="suku-cadang" element={<PlaceholderPage title="Manajemen Suku Cadang" stage="Tahap 9" />} />
        <Route path="invoice" element={<PlaceholderPage title="Manajemen Invoice" stage="Tahap 10" />} />
        <Route path="laporan" element={<PlaceholderPage title="Laporan & Statistik" stage="Tahap 10" />} />
        <Route path="pengaturan" element={<PlaceholderPage title="Pengaturan Bengkel" stage="Tahap 11" />} />
        <Route path="komponen" element={<ComponentShowcasePage />} />
      </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
