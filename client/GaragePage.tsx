import type { Booking } from './types'
import { formatDate } from '@/lib/utils'

export const bookingCode = (b: Pick<Booking, 'id' | 'code'>) => b.code ?? `BK-${String(b.id).padStart(4, '0')}`
export const safeDate = (d?: string | null) => (d ? formatDate(d) : '—')
export const todayISO = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const vehicleLabel = (v?: Booking['vehicle']) => (v ? `${v.brand} ${v.model} · ${v.plateNumber}` : '—')
