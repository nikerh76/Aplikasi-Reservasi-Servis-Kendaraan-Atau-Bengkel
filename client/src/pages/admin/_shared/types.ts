/**
 * Tipe data bagian admin (Anggota 3). Dipisah dari src/api/ milik Anggota 2 agar tidak bentrok.
 * Bentuk JSON adalah USULAN kontrak untuk Anggota 1 — lihat docs/API-KONTRAK-ADMIN.md.
 */
import type { Booking } from '@/api/types'

export interface MonthlyStat {
  /** Format YYYY-MM */ month: string
  bookings: number
  /** Rupiah, hanya dari booking Selesai */ revenue: number
}

/** GET /dashboard/admin */
export interface AdminDashboard {
  totalCustomers: number
  totalVehicles: number
  bookingsToday: number
  pendingBookings: number
  inProgressBookings: number
  completedBookings: number
  revenueThisMonth: number
  totalRevenue: number
  /** 6 bulan terakhir, urut lama → baru */
  monthly: MonthlyStat[]
  /** Booking terbaru (maks. 8), urut terbaru dulu */
  recentBookings: Booking[]
}
