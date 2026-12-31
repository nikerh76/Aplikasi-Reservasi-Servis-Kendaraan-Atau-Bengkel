export type BookingStatus = 'Menunggu' | 'Dikerjakan' | 'Selesai' | 'Dibatalkan'

const NEXT: Record<BookingStatus, BookingStatus[]> = {
  Menunggu: ['Dikerjakan', 'Dibatalkan'],
  Dikerjakan: ['Selesai', 'Dibatalkan'],
  Selesai: [],
  Dibatalkan: [],
}
export const canTransition = (from: BookingStatus, to: BookingStatus) => NEXT[from]?.includes(to) ?? false
/** Booking yang masih boleh diubah rinciannya (layanan/suku cadang/biaya/catatan). */
export const isEditable = (s: string) => s === 'Menunggu' || s === 'Dikerjakan'
/** Status yang menghitung kuota sesi. */
export const countsTowardCapacity = (s: string) => s !== 'Dibatalkan'
export const bookingCode = (id: number) => `BK-${String(id).padStart(4, '0')}`
export const invoiceNumber = (bookingId: number) => `INV-${String(bookingId).padStart(5, '0')}`
