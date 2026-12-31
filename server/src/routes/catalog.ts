import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { adminOnly, authenticate, isAdmin } from '../middleware/auth.js'
import { handler, idParam, notFound, conflict } from '../utils/http.js'
import { serviceTypeSchema, sparePartSchema, stockSchema } from '../validators/index.js'
import { serviceTypeDto, sparePartDto } from '../services/serialize.js'

/** Katalog layanan. Dipasang di /service-types dan /services. Customer hanya melihat yang aktif. */
export const serviceTypesRouter = Router()
serviceTypesRouter.use(authenticate)

serviceTypesRouter.get('/', handler(async (req, res) => {
  const q = String(req.query.q ?? '').trim()
  const category = String(req.query.category ?? '').trim()
  const rows = await prisma.serviceType.findMany({
    where: { ...(isAdmin(req) ? {} : { isActive: true }), ...(q ? { name: { contains: q } } : {}), ...(category ? { category } : {}) },
    orderBy: [{ category: 'asc' }, { name: 'asc' }],
  })
  res.json(rows.map(serviceTypeDto))
}))
serviceTypesRouter.get('/:id', handler(async (req, res) => {
  const s = await prisma.serviceType.findUnique({ where: { id: idParam(req) } })
  if (!s || (!s.isActive && !isAdmin(req))) throw notFound('Layanan tidak ditemukan.')
  res.json(serviceTypeDto(s))
}))
serviceTypesRouter.post('/', adminOnly, handler(async (req, res) => {
  res.status(201).json(serviceTypeDto(await prisma.serviceType.create({ data: serviceTypeSchema.parse(req.body) })))
}))
serviceTypesRouter.put('/:id', adminOnly, handler(async (req, res) => {
  const id = idParam(req)
  if (!(await prisma.serviceType.findUnique({ where: { id } }))) throw notFound('Layanan tidak ditemukan.')
  res.json(serviceTypeDto(await prisma.serviceType.update({ where: { id }, data: serviceTypeSchema.parse(req.body) })))
}))
serviceTypesRouter.delete('/:id', adminOnly, handler(async (req, res) => {
  const id = idParam(req)
  if (!(await prisma.serviceType.findUnique({ where: { id } }))) throw notFound('Layanan tidak ditemukan.')
  const used = (await prisma.booking.count({ where: { serviceTypeId: id } })) + (await prisma.bookingDetail.count({ where: { serviceTypeId: id } }))
  if (used) throw conflict('Layanan sudah dipakai di booking. Nonaktifkan saja (isActive=false).')
  await prisma.serviceType.delete({ where: { id } })
  res.status(204).end()
}))

export const sparePartsRouter = Router()
sparePartsRouter.use(authenticate, adminOnly)
sparePartsRouter.get('/', handler(async (req, res) => {
  const q = String(req.query.q ?? '').trim()
  const category = String(req.query.category ?? '').trim()
  const rows = await prisma.sparePart.findMany({
    where: { ...(q ? { OR: [{ name: { contains: q } }, { code: { contains: q } }] } : {}), ...(category ? { category } : {}) },
    orderBy: { name: 'asc' },
  })
  res.json(rows.map(sparePartDto))
}))
sparePartsRouter.post('/', handler(async (req, res) => {
  res.status(201).json(sparePartDto(await prisma.sparePart.create({ data: sparePartSchema.parse(req.body) })))
}))
sparePartsRouter.put('/:id', handler(async (req, res) => {
  const id = idParam(req)
  if (!(await prisma.sparePart.findUnique({ where: { id } }))) throw notFound('Suku cadang tidak ditemukan.')
  res.json(sparePartDto(await prisma.sparePart.update({ where: { id }, data: sparePartSchema.parse(req.body) })))
}))
/** Penyesuaian stok: {delta} (+/-) atau {stock} (set langsung). Tidak boleh negatif. */
sparePartsRouter.patch('/:id/stock', handler(async (req, res) => {
  const id = idParam(req)
  const d = stockSchema.parse(req.body)
  const p = await prisma.sparePart.findUnique({ where: { id } })
  if (!p) throw notFound('Suku cadang tidak ditemukan.')
  if (d.stock !== undefined) return void res.json(sparePartDto(await prisma.sparePart.update({ where: { id }, data: { stock: d.stock } })))
  const r = await prisma.sparePart.updateMany({ where: { id, stock: { gte: -d.delta! } }, data: { stock: { increment: d.delta! } } })
  if (r.count === 0) throw conflict('Stok tidak boleh negatif.')
  res.json(sparePartDto(await prisma.sparePart.findUniqueOrThrow({ where: { id } })))
}))
sparePartsRouter.delete('/:id', handler(async (req, res) => {
  const id = idParam(req)
  if (!(await prisma.sparePart.findUnique({ where: { id } }))) throw notFound('Suku cadang tidak ditemukan.')
  if (await prisma.bookingSparePart.count({ where: { sparePartId: id } })) throw conflict('Suku cadang sudah dipakai di booking dan tidak dapat dihapus.')
  await prisma.sparePart.delete({ where: { id } })
  res.status(204).end()
}))
