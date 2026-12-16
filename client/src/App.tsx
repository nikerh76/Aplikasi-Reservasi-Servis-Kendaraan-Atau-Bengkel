import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from '@/layouts/admin'
import { PlaceholderPage } from '@/pages/admin/PlaceholderPage'
import { ComponentShowcasePage } from '@/pages/admin/ComponentShowcasePage'

/**
 * SEMENTARA — harness dev untuk bagian admin.
 * Routing utama & ProtectedRoute dikoordinasikan dengan Anggota 2; salin blok <Route path="/admin"> ke router tim.
 */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin" replace />} />
      <Route path="/admin" element={<AdminLayout user={{ name: 'Budi Santoso', role: 'Kepala Mekanik' }} onLogout={() => alert('Logout (belum terhubung)')} />}>
        <Route index element={<PlaceholderPage title="Dashboard Operasional Bengkel" stage="Tahap 4" />} />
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
    </Routes>
  )
}
