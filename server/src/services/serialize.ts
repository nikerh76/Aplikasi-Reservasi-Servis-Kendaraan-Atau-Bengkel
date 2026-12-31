import type { Prisma } from '../generated/prisma/client.js'
import { fromDateOnly } from '../utils/dates.js'
import { computeTotals, isLowStock } from '../utils/pricing.js'

export const bookingInclude = {
  user: true, vehicle: true, serviceType: true, session: true, details: true, parts: true, invoice: true,
} satisfies Prisma.BookingInclude
export type BookingFull = Prisma.BookingGetPayload<{ include: typeof bookingInclude }>

export const roleLabel = (r: 'ADMIN' | 'CUSTOMER') => (r === 'ADMIN' ? 'admin' : 'customer')

export const userDto = (u: { id: number; name: string; email: string; phone: string | null; role: 'ADMIN' | 'CUSTOMER' }) =>
  ({ id: u.id, name: u.name, email: u.email, phone: u.phone, role: roleLabel(u.role) })

export const vehicleDto = (v: { id: number; plateNumber: string; brand: string; model: string; year: number | null; type: string }) =>
  ({ id: v.id, plateNumber: v.plateNumber, brand: v.brand, model: v.model, year: v.year, type: v.type })

export const serviceTypeDto = (s: { id: number; name: string; description: string | null; price: number; duration: number | null; category: string; intervalDays: number | null; isActive: boolean }) =>
  ({ id: s.id, name: s.name, description: s.description, price: s.price, duration: s.duration, category: s.category, intervalDays: s.intervalDays, isActive: s.isActive })

export const sparePartDto = (p: { id: number; code: string; name: string; category: string; price: number; stock: number; description: string | null }) =>
  ({ id: p.id, code: p.code, name: p.name, category: p.category, price: p.price, stock: p.stock, description: p.description, isLowStock: isLowStock(p.stock) })

export function bookingTotals(b: BookingFull) {
  const pkg = b.details.find((d) => d.kind === 'package')
  return computeTotals({
    packagePrice: pkg ? pkg.price * pkg.qty : b.serviceType.price,
    additional: b.details.filter((d) => d.kind === 'additional'),
    parts: b.parts,
    laborCost: b.laborCost,
  })
}

export function bookingDto(b: BookingFull) {
  const lines = [
    ...b.details.map((d) => ({ id: d.id, lineId: `svc-${d.id}`, kind: 'service' as const, name: d.name, qty: d.qty, price: d.price, subtotal: d.price * d.qty, removable: d.kind === 'additional' })),
    ...b.parts.map((p) => ({ id: p.id, lineId: `part-${p.id}`, kind: 'part' as const, name: p.name, qty: p.qty, price: p.price, subtotal: p.price * p.qty, removable: true })),
    ...(b.laborCost > 0 ? [{ id: 0, lineId: 'labor', kind: 'labor' as const, name: 'Biaya tenaga kerja', qty: 1, price: b.laborCost, subtotal: b.laborCost, removable: false }] : []),
  ]
  const totals = bookingTotals(b)
  return {
    id: b.id, code: b.code, status: b.status, bookingDate: fromDateOnly(b.bookingDate), session: b.session.label, complaint: b.complaint,
    customer: { id: b.user.id, name: b.user.name, phone: b.user.phone, email: b.user.email },
    vehicle: vehicleDto(b.vehicle),
    servicePackage: { id: b.serviceType.id, name: b.serviceType.name, price: b.serviceType.price },
    lines, serviceNotes: b.serviceNotes, laborCost: b.laborCost,
    totalAmount: totals.total, breakdown: totals,
    invoice: b.invoice ? { id: b.invoice.id, invoiceNumber: b.invoice.invoiceNumber, paymentStatus: b.invoice.paymentStatus } : null,
    createdAt: b.createdAt.toISOString(),
  }
}
export type BookingDto = ReturnType<typeof bookingDto>

export function invoiceDto(i: { id: number; invoiceNumber: string; issuedAt: Date; totalAmount: number; paymentStatus: string; paymentMethod: string | null; paidAt: Date | null }, booking: BookingFull) {
  return {
    id: i.id, invoiceNumber: i.invoiceNumber, issuedAt: i.issuedAt.toISOString(), totalAmount: i.totalAmount,
    paymentStatus: i.paymentStatus, paymentMethod: i.paymentMethod, paidAt: i.paidAt?.toISOString() ?? null,
    booking: bookingDto(booking),
  }
}
