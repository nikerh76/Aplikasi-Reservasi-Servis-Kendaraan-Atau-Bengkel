/**
 * Tipe data bagian pelanggan (Anggota 2). Bentuk JSON mengikuti docs/API-KONTRAK-PELANGGAN.md
 * (camelCase, seperti keluaran Prisma). Jika API Anggota 1 berbeda, ubah di sini + services.ts saja.
 */
export type BookingStatus = 'Menunggu' | 'Dikerjakan' | 'Selesai'
export const BOOKING_STATUSES: BookingStatus[] = ['Menunggu', 'Dikerjakan', 'Selesai']

export interface Vehicle { id: number; plateNumber: string; brand: string; model: string; year?: number; type?: string }
export type VehicleInput = Omit<Vehicle, 'id'>

export interface ServiceType {
  id: number; name: string; description?: string | null; price: number
  /** menit */ duration?: number | null
  category?: 'Paket' | 'Tambahan'; isActive?: boolean
}

export interface BookingLine { id?: number; kind: 'service' | 'part' | 'labor'; name: string; qty: number; price: number; subtotal: number }

export interface BookingInput {
  vehicleId: number; serviceTypeId: number; additionalServiceIds?: number[]
  bookingDate: string; session: string; complaint?: string
}

export interface Booking {
  id: number; code?: string; status: BookingStatus
  bookingDate: string
  /** Nama/jam sesi, mis. "08:00 - 10:00" */ session: string
  complaint?: string | null
  customer?: { id: number; name: string; phone?: string | null; email?: string }
  vehicle?: Vehicle
  servicePackage?: { id: number; name: string; price?: number }
  lines?: BookingLine[]
  serviceNotes?: string | null
  laborCost?: number
  /** Dihitung backend. Frontend hanya menampilkan. */ totalAmount?: number
  createdAt?: string
}

export interface SessionAvailability { session: string; capacity: number; booked: number }

export interface Invoice {
  id: number; invoiceNumber: string; issuedAt: string; totalAmount: number
  paymentStatus: 'Belum Lunas' | 'Lunas'; paymentMethod?: string | null
  booking?: Booking
}

/** Pengguna yang login (pelanggan atau admin). */
export interface AuthUser { id: number; name: string; email: string; role: string; phone?: string | null }

export interface CustomerDashboard {
  totalVehicles: number; activeBookings: number; completedServices: number
  /** Rekomendasi servis berikutnya (opsional, fitur tambahan) */
  nextServiceDate?: string | null; nextServiceNote?: string | null
  upcomingBookings?: Booking[]
}
