import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { authenticate, isAdmin } from '../middleware/auth.js'
import { handler, idParam, notFound, conflict } from '../utils/http.js'
import { vehicleSchema } from '../validators/index.js'
import { vehicleDto } from '../services/serialize.js'

export const vehiclesRouter = Router()
vehiclesRouter.use(authenticate)

const scope = (req: Parameters<typeof isAdmin>[0] & { auth?: { id: number } }, id: number) => (isAdmin(req) ? { id } : { id, userId: req.auth!.id })

vehiclesRouter.get('/', handler(async (req, res) => {
  const q = String(req.query.q ?? '').trim()
  const brand = String(req.query.brand ?? '').trim()
  const rows = await prisma.vehicle.findMany({
    where: { ...(isAdmin(req) ? {} : { userId: req.auth!.id }), ...(q ? { plateNumber: { contains: q } } : {}), ...(brand ? { brand } : {}) },
    include: { user: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' }, take: 500,
  })
  res.json(rows.map((v) => ({ ...vehicleDto(v), owner: v.user })))
}))

vehiclesRouter.post('/', handler(async (req, res) => {
  const d = vehicleSchema.parse(req.body)
  if (await prisma.vehicle.findUnique({ where: { plateNumber: d.plateNumber } })) throw conflict('Nomor polisi sudah terdaftar.')
  res.status(201).json(vehicleDto(await prisma.vehicle.create({ data: { ...d, userId: req.auth!.id } })))
}))

vehiclesRouter.get('/:id', handler(async (req, res) => {
  const v = await prisma.vehicle.findFirst({ where: scope(req, idParam(req)) })
  if (!v) throw notFound('Kendaraan tidak ditemukan.')
  res.json(vehicleDto(v))
}))

vehiclesRouter.put('/:id', handler(async (req, res) => {
  const id = idParam(req)
  const d = vehicleSchema.parse(req.body)
  if (!(await prisma.vehicle.findFirst({ where: scope(req, id) }))) throw notFound('Kendaraan tidak ditemukan.')
  const dup = await prisma.vehicle.findUnique({ where: { plateNumber: d.plateNumber } })
  if (dup && dup.id !== id) throw conflict('Nomor polisi sudah terdaftar.')
  res.json(vehicleDto(await prisma.vehicle.update({ where: { id }, data: d })))
}))

vehiclesRouter.delete('/:id', handler(async (req, res) => {
  const id = idParam(req)
  if (!(await prisma.vehicle.findFirst({ where: scope(req, id) }))) throw notFound('Kendaraan tidak ditemukan.')
  if (await prisma.booking.count({ where: { vehicleId: id } })) throw conflict('Kendaraan memiliki riwayat booking dan tidak dapat dihapus.')
  await prisma.vehicle.delete({ where: { id } })
  res.status(204).end()
}))
