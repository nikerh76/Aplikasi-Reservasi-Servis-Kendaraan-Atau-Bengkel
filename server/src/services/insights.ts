import { prisma } from '../lib/prisma.js'
import { addDays, fromDateOnly, lastMonths, monthKey, toDateOnly, todayISO } from '../utils/dates.js'
import { bookingDto, bookingInclude, invoiceDto } from './serialize.js'
import { notFound } from '../utils/http.js'
import type { Auth } from './bookings.js'

export async function adminDashboard() {
  const today = toDateOnly(todayISO())
  const months = lastMonths(6)
  const monthStart = toDateOnly(`${months[months.length - 1]}-01`)
  const sixStart = toDateOnly(`${months[0]}-01`)
  const [totalCustomers, totalVehicles, bookingsToday, pending, inProgress, completed, paidTotal, invoices, bookingsRecent, recent] = await Promise.all([
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.vehicle.count(),
    prisma.booking.count({ where: { bookingDate: today, status: { not: 'Dibatalkan' } } }),
    prisma.booking.count({ where: { status: 'Menunggu' } }),
    prisma.booking.count({ where: { status: 'Dikerjakan' } }),
    prisma.booking.count({ where: { status: 'Selesai' } }),
    prisma.invoice.aggregate({ _sum: { totalAmount: true } }),
    prisma.invoice.findMany({ where: { booking: { status: 'Selesai', bookingDate: { gte: sixStart } } }, select: { totalAmount: true, booking: { select: { bookingDate: true } } } }),
    prisma.booking.findMany({ where: { bookingDate: { gte: sixStart }, status: { not: 'Dibatalkan' } }, select: { bookingDate: true } }),
    prisma.booking.findMany({ where: { status: { not: 'Dibatalkan' } }, include: bookingInclude, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: 8 }),
  ])
  const byMonth = new Map(months.map((m) => [m, { month: m, bookings: 0, revenue: 0 }]))
  for (const b of bookingsRecent) { const r = byMonth.get(monthKey(b.bookingDate)); if (r) r.bookings += 1 }
  for (const i of invoices) { const r = byMonth.get(monthKey(i.booking.bookingDate)); if (r) r.revenue += i.totalAmount }
  const revenueThisMonth = byMonth.get(monthKey(monthStart))?.revenue ?? 0
  return {
    totalCustomers, totalVehicles, bookingsToday, pendingBookings: pending, inProgressBookings: inProgress, completedBookings: completed,
    revenueThisMonth, totalRevenue: paidTotal._sum.totalAmount ?? 0,
    monthly: [...byMonth.values()], recentBookings: recent.map(bookingDto),
  }
}

export async function customerDashboard(auth: Auth) {
  const today = toDateOnly(todayISO())
  const [totalVehicles, activeBookings, completedServices, lastDone, upcoming] = await Promise.all([
    prisma.vehicle.count({ where: { userId: auth.id } }),
    prisma.booking.count({ where: { userId: auth.id, status: { in: ['Menunggu', 'Dikerjakan'] } } }),
    prisma.booking.count({ where: { userId: auth.id, status: 'Selesai' } }),
    prisma.booking.findFirst({ where: { userId: auth.id, status: 'Selesai' }, orderBy: [{ bookingDate: 'desc' }, { id: 'desc' }], include: { serviceType: true, vehicle: true } }),
    prisma.booking.findMany({ where: { userId: auth.id, status: { in: ['Menunggu', 'Dikerjakan'] }, bookingDate: { gte: today } }, include: bookingInclude, orderBy: [{ bookingDate: 'asc' }, { id: 'asc' }], take: 5 }),
  ])
  let nextServiceDate: string | null = null
  let nextServiceNote: string | null = null
  if (lastDone?.serviceType.intervalDays) {
    nextServiceDate = addDays(fromDateOnly(lastDone.bookingDate), lastDone.serviceType.intervalDays)
    nextServiceNote = `Servis berkala berikutnya untuk ${lastDone.vehicle.plateNumber} (${lastDone.serviceType.name}).`
  }
  return { totalVehicles, activeBookings, completedServices, nextServiceDate, nextServiceNote, upcomingBookings: upcoming.map(bookingDto) }
}

export async function listInvoices(auth: Auth) {
  const rows = await prisma.invoice.findMany({
    where: auth.role === 'ADMIN' ? {} : { booking: { userId: auth.id } },
    include: { booking: { include: bookingInclude } }, orderBy: { issuedAt: 'desc' }, take: 500,
  })
  return rows.map((r) => invoiceDto(r, r.booking))
}

export async function getInvoice(auth: Auth, id: number) {
  const r = await prisma.invoice.findUnique({ where: { id }, include: { booking: { include: bookingInclude } } })
  if (!r || (auth.role !== 'ADMIN' && r.booking.userId !== auth.id)) throw notFound('Invoice tidak ditemukan.')
  return invoiceDto(r, r.booking)
}

export async function setPayment(id: number, status: 'Belum Lunas' | 'Lunas', method: string | null) {
  const exists = await prisma.invoice.findUnique({ where: { id } })
  if (!exists) throw notFound('Invoice tidak ditemukan.')
  const r = await prisma.invoice.update({
    where: { id }, data: { paymentStatus: status, paymentMethod: status === 'Lunas' ? method : null, paidAt: status === 'Lunas' ? new Date() : null },
    include: { booking: { include: bookingInclude } },
  })
  return invoiceDto(r, r.booking)
}

export async function report(from?: string, to?: string) {
  const range = from || to ? { ...(from ? { gte: toDateOnly(from) } : {}), ...(to ? { lte: toDateOnly(to) } : {}) } : undefined
  const bookings = await prisma.booking.findMany({ where: range ? { bookingDate: range } : {}, include: bookingInclude })
  const byStatus: Record<string, number> = { Menunggu: 0, Dikerjakan: 0, Selesai: 0, Dibatalkan: 0 }
  const popular = new Map<string, { name: string; count: number }>()
  let revenue = 0, paid = 0
  for (const b of bookings) {
    byStatus[b.status] = (byStatus[b.status] ?? 0) + 1
    if (b.status === 'Dibatalkan') continue
    const p = popular.get(b.serviceType.name) ?? { name: b.serviceType.name, count: 0 }
    p.count += 1; popular.set(b.serviceType.name, p)
    if (b.invoice) { revenue += b.invoice.totalAmount; if (b.invoice.paymentStatus === 'Lunas') paid += b.invoice.totalAmount }
  }
  return {
    from: from ?? null, to: to ?? null, totalBookings: bookings.length, byStatus, revenue, paidRevenue: paid, unpaidRevenue: revenue - paid,
    popularServices: [...popular.values()].sort((a, b) => b.count - a.count).slice(0, 5),
  }
}
