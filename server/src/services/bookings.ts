import type { Prisma } from '../generated/prisma/client.js'
import { prisma } from '../lib/prisma.js'
import { badRequest, conflict, notFound } from '../utils/http.js'
import { dayOfWeek, toDateOnly, todayISO } from '../utils/dates.js'
import { isSessionFull } from '../utils/pricing.js'
import { bookingCode, canTransition, invoiceNumber, isEditable, type BookingStatus } from '../utils/transitions.js'
import { bookingDto, bookingInclude, bookingTotals, type BookingFull } from './serialize.js'

export interface Auth { id: number; role: 'ADMIN' | 'CUSTOMER' }
type Tx = Prisma.TransactionClient

async function loadBooking(db: Tx | typeof prisma, id: number) {
  const b = await db.booking.findUnique({ where: { id }, include: bookingInclude })
  if (!b) throw notFound('Booking tidak ditemukan.')
  return b
}
/** Customer hanya boleh melihat bookingnya sendiri; 404 (bukan 403) agar ID tidak bocor. */
function assertAccess(auth: Auth, b: { userId: number }) {
  if (auth.role !== 'ADMIN' && b.userId !== auth.id) throw notFound('Booking tidak ditemukan.')
}

export async function getAvailability(date: string) {
  const [sessions, hours, rows] = await Promise.all([
    prisma.workshopSession.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.operatingHour.findUnique({ where: { dayOfWeek: dayOfWeek(date) } }),
    prisma.booking.groupBy({ by: ['sessionId'], where: { bookingDate: toDateOnly(date), status: { not: 'Dibatalkan' } }, _count: { _all: true } }),
  ])
  const open = hours ? hours.isOpen : true
  const booked = new Map(rows.map((r) => [r.sessionId, r._count._all]))
  return sessions.map((s) => ({ session: s.label, capacity: open ? s.capacity : 0, booked: booked.get(s.id) ?? 0 }))
}

export interface CreateInput {
  vehicleId: number; serviceTypeId: number; additionalServiceIds: number[]
  bookingDate: string; session: string; complaint: string | null
}

export async function createBooking(auth: Auth, input: CreateInput) {
  if (input.bookingDate < todayISO()) throw badRequest('Tanggal booking tidak boleh di masa lalu.')
  const vehicle = await prisma.vehicle.findUnique({ where: { id: input.vehicleId } })
  if (!vehicle || vehicle.userId !== auth.id) throw badRequest('Kendaraan tidak valid.')
  const pkg = await prisma.serviceType.findUnique({ where: { id: input.serviceTypeId } })
  if (!pkg || !pkg.isActive || pkg.category !== 'Paket') throw badRequest('Paket servis tidak valid.')
  const extraIds = [...new Set(input.additionalServiceIds)]
  const extras = extraIds.length ? await prisma.serviceType.findMany({ where: { id: { in: extraIds }, isActive: true, category: 'Tambahan' } }) : []
  if (extras.length !== extraIds.length) throw badRequest('Layanan tambahan tidak valid.')
  const session = await prisma.workshopSession.findFirst({ where: { label: input.session, isActive: true } })
  if (!session) throw badRequest('Sesi tidak valid.')
  const hours = await prisma.operatingHour.findUnique({ where: { dayOfWeek: dayOfWeek(input.bookingDate) } })
  if (hours && !hours.isOpen) throw badRequest('Bengkel tutup pada hari tersebut.')

  const date = toDateOnly(input.bookingDate)
  const id = await prisma.$transaction(async (tx) => {
    // Kunci baris sesi → permintaan bersamaan untuk sesi yang sama dieksekusi berurutan, jadi kuota tidak bisa terlampaui.
    await tx.$queryRaw`SELECT id FROM workshop_sessions WHERE id = ${session.id} FOR UPDATE`
    const booked = await tx.booking.count({ where: { bookingDate: date, sessionId: session.id, status: { not: 'Dibatalkan' } } })
    if (isSessionFull(booked, session.capacity)) throw conflict('Kuota sesi ini sudah penuh. Silakan pilih sesi atau tanggal lain.')
    const dup = await tx.booking.findFirst({ where: { vehicleId: vehicle.id, bookingDate: date, status: { not: 'Dibatalkan' } }, select: { id: true } })
    if (dup) throw conflict('Kendaraan ini sudah memiliki booking pada tanggal tersebut.')
    const created = await tx.booking.create({
      data: {
        code: `TMP-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, userId: auth.id, vehicleId: vehicle.id, serviceTypeId: pkg.id,
        sessionId: session.id, bookingDate: date, complaint: input.complaint,
        details: { create: [
          { kind: 'package', serviceTypeId: pkg.id, name: pkg.name, price: pkg.price, qty: 1 },
          ...extras.map((e) => ({ kind: 'additional', serviceTypeId: e.id, name: e.name, price: e.price, qty: 1 })),
        ] },
      },
    })
    await tx.booking.update({ where: { id: created.id }, data: { code: bookingCode(created.id) } })
    return created.id
  })
  return bookingDto(await loadBooking(prisma, id))
}

export interface ListQuery { q?: string; status?: string; date?: string; from?: string; to?: string; session?: string; includeCancelled?: string; page?: number; pageSize?: number }

export async function listBookings(auth: Auth, query: ListQuery) {
  const where: Prisma.BookingWhereInput = {}
  if (auth.role !== 'ADMIN') { where.userId = auth.id; where.status = query.status ?? { not: 'Dibatalkan' } }
  else if (query.status) where.status = query.status
  else if (!query.includeCancelled) where.status = { not: 'Dibatalkan' }
  if (query.date) where.bookingDate = toDateOnly(query.date)
  else if (query.from || query.to) where.bookingDate = { ...(query.from ? { gte: toDateOnly(query.from) } : {}), ...(query.to ? { lte: toDateOnly(query.to) } : {}) }
  if (query.session) where.session = { label: query.session }
  if (query.q) where.OR = [
    { code: { contains: query.q } }, { user: { name: { contains: query.q } } }, { vehicle: { plateNumber: { contains: query.q } } },
  ]
  const orderBy: Prisma.BookingOrderByWithRelationInput[] = auth.role === 'ADMIN'
    ? [{ bookingDate: 'desc' }, { session: { sortOrder: 'asc' } }, { id: 'desc' }]
    : [{ bookingDate: 'desc' }, { id: 'desc' }]
  if (query.page) {
    const pageSize = query.pageSize ?? 10
    const [total, rows] = await Promise.all([
      prisma.booking.count({ where }),
      prisma.booking.findMany({ where, include: bookingInclude, orderBy, skip: (query.page - 1) * pageSize, take: pageSize }),
    ])
    return { items: rows.map(bookingDto), total, page: query.page, pageSize }
  }
  return (await prisma.booking.findMany({ where, include: bookingInclude, orderBy, take: 500 })).map(bookingDto)
}

export async function getBooking(auth: Auth, id: number) {
  const b = await loadBooking(prisma, id)
  assertAccess(auth, b)
  return bookingDto(b)
}

/** Customer membatalkan bookingnya sendiri — hanya saat masih Menunggu. */
export async function cancelOwnBooking(auth: Auth, id: number) {
  const b = await loadBooking(prisma, id)
  assertAccess(auth, b)
  if (b.status !== 'Menunggu') throw conflict('Booking hanya bisa dibatalkan saat berstatus Menunggu.')
  await prisma.booking.update({ where: { id }, data: { status: 'Dibatalkan' } })
  return { id }
}

async function restoreStock(tx: Tx, b: BookingFull) {
  for (const p of b.parts) await tx.sparePart.update({ where: { id: p.sparePartId }, data: { stock: { increment: p.qty } } })
}

export async function changeStatus(id: number, to: BookingStatus) {
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM bookings WHERE id = ${id} FOR UPDATE`
    const b = await loadBooking(tx, id)
    if (b.status === to) return
    if (!canTransition(b.status as BookingStatus, to)) throw conflict(`Status tidak bisa diubah dari ${b.status} ke ${to}.`)
    if (to === 'Dibatalkan') await restoreStock(tx, b)
    await tx.booking.update({ where: { id }, data: { status: to } })
    if (to === 'Selesai') {
      const total = bookingTotals(b).total
      await tx.invoice.upsert({
        where: { bookingId: id },
        create: { bookingId: id, invoiceNumber: invoiceNumber(id), totalAmount: total },
        update: { totalAmount: total },
      })
    }
  })
  return bookingDto(await loadBooking(prisma, id))
}

export async function updateBooking(id: number, data: { status?: BookingStatus; serviceNotes?: string | null; laborCost?: number }) {
  const b = await loadBooking(prisma, id)
  if (data.serviceNotes !== undefined || data.laborCost !== undefined) {
    if (!isEditable(b.status)) throw conflict('Booking yang sudah selesai/dibatalkan tidak dapat diubah.')
    await prisma.booking.update({ where: { id }, data: {
      ...(data.serviceNotes !== undefined ? { serviceNotes: data.serviceNotes } : {}),
      ...(data.laborCost !== undefined ? { laborCost: data.laborCost } : {}),
    } })
  }
  if (data.status) return changeStatus(id, data.status)
  return bookingDto(await loadBooking(prisma, id))
}

export type DetailInput = { type: 'service'; serviceTypeId: number; qty: number } | { type: 'part'; sparePartId: number; qty: number }

export async function addDetail(id: number, input: DetailInput) {
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM bookings WHERE id = ${id} FOR UPDATE`
    const b = await loadBooking(tx, id)
    if (!isEditable(b.status)) throw conflict('Rincian hanya bisa diubah saat booking Menunggu/Dikerjakan.')
    if (input.type === 'service') {
      const s = await tx.serviceType.findUnique({ where: { id: input.serviceTypeId } })
      if (!s || !s.isActive || s.category !== 'Tambahan') throw badRequest('Layanan tambahan tidak valid.')
      await tx.bookingDetail.create({ data: { bookingId: id, serviceTypeId: s.id, kind: 'additional', name: s.name, price: s.price, qty: input.qty } })
    } else {
      const p = await tx.sparePart.findUnique({ where: { id: input.sparePartId } })
      if (!p) throw badRequest('Suku cadang tidak ditemukan.')
      // Pengurangan stok atomik: gagal bila stok tidak cukup.
      const res = await tx.sparePart.updateMany({ where: { id: p.id, stock: { gte: input.qty } }, data: { stock: { decrement: input.qty } } })
      if (res.count === 0) throw conflict(`Stok ${p.name} tidak cukup (tersisa ${p.stock}).`)
      await tx.bookingSparePart.create({ data: { bookingId: id, sparePartId: p.id, name: p.name, price: p.price, qty: input.qty } })
    }
  })
  return bookingDto(await loadBooking(prisma, id))
}

export async function removeDetail(id: number, lineId: string) {
  const m = /^(svc|part)-(\d+)$/.exec(lineId)
  if (!m) throw badRequest('ID baris tidak valid.')
  const rowId = Number(m[2])
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM bookings WHERE id = ${id} FOR UPDATE`
    const b = await loadBooking(tx, id)
    if (!isEditable(b.status)) throw conflict('Rincian hanya bisa diubah saat booking Menunggu/Dikerjakan.')
    if (m[1] === 'svc') {
      const d = b.details.find((x) => x.id === rowId)
      if (!d) throw notFound('Baris tidak ditemukan.')
      if (d.kind === 'package') throw badRequest('Paket utama tidak dapat dihapus.')
      await tx.bookingDetail.delete({ where: { id: rowId } })
    } else {
      const p = b.parts.find((x) => x.id === rowId)
      if (!p) throw notFound('Baris tidak ditemukan.')
      await tx.sparePart.update({ where: { id: p.sparePartId }, data: { stock: { increment: p.qty } } })
      await tx.bookingSparePart.delete({ where: { id: rowId } })
    }
  })
  return bookingDto(await loadBooking(prisma, id))
}

export async function getInvoiceForBooking(auth: Auth, id: number) {
  const b = await loadBooking(prisma, id)
  assertAccess(auth, b)
  if (!b.invoice) throw notFound('Invoice belum tersedia (booking belum selesai).')
  return { b, invoice: b.invoice }
}
