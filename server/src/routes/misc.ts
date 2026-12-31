import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { adminOnly, authenticate, requireRole } from '../middleware/auth.js'
import { handler, idParam, notFound } from '../utils/http.js'
import { customerUpdateSchema, operatingHoursSchema, paymentSchema, reportQuery, sessionSchema, workshopSchema } from '../validators/index.js'
import * as ins from '../services/insights.js'
import * as settings from '../services/settings.js'

export const invoicesRouter = Router()
invoicesRouter.use(authenticate)
invoicesRouter.get('/', handler(async (req, res) => { res.json(await ins.listInvoices(req.auth!)) }))
invoicesRouter.get('/:id', handler(async (req, res) => { res.json(await ins.getInvoice(req.auth!, idParam(req))) }))
invoicesRouter.put('/:id/payment', adminOnly, handler(async (req, res) => {
  const d = paymentSchema.parse(req.body)
  res.json(await ins.setPayment(idParam(req), d.paymentStatus, d.paymentMethod))
}))

export const dashboardRouter = Router()
dashboardRouter.use(authenticate)
dashboardRouter.get('/customer', requireRole('CUSTOMER'), handler(async (req, res) => { res.json(await ins.customerDashboard(req.auth!)) }))
dashboardRouter.get('/admin', adminOnly, handler(async (_req, res) => { res.json(await ins.adminDashboard()) }))

export const reportsRouter = Router()
reportsRouter.use(authenticate, adminOnly)
reportsRouter.get('/', handler(async (req, res) => { const q = reportQuery.parse(req.query); res.json(await ins.report(q.from, q.to)) }))

export const settingsRouter = Router()
settingsRouter.get('/public', handler(async (_req, res) => { res.json(await settings.getSettings()) }))
settingsRouter.use(authenticate, adminOnly)
settingsRouter.get('/', handler(async (_req, res) => { res.json(await settings.getSettings()) }))
settingsRouter.put('/workshop', handler(async (req, res) => { res.json(await settings.saveWorkshop(workshopSchema.parse(req.body))) }))
settingsRouter.put('/operating-hours', handler(async (req, res) => { res.json(await settings.saveHours(operatingHoursSchema.parse(req.body))) }))
settingsRouter.post('/sessions', handler(async (req, res) => { res.status(201).json(await settings.createSession(sessionSchema.parse(req.body))) }))
settingsRouter.put('/sessions/:id', handler(async (req, res) => { res.json(await settings.updateSession(idParam(req), sessionSchema.parse(req.body))) }))
settingsRouter.delete('/sessions/:id', handler(async (req, res) => { await settings.deleteSession(idParam(req)); res.status(204).end() }))

export const customersRouter = Router()
customersRouter.use(authenticate, adminOnly)
const customerSelect = { id: true, name: true, email: true, phone: true, isActive: true, createdAt: true, _count: { select: { vehicles: true, bookings: true } } } as const
customersRouter.get('/', handler(async (req, res) => {
  const q = String(req.query.q ?? '').trim()
  const rows = await prisma.user.findMany({
    where: { role: 'CUSTOMER', ...(q ? { OR: [{ name: { contains: q } }, { email: { contains: q } }, { phone: { contains: q } }] } : {}) },
    select: customerSelect, orderBy: { createdAt: 'desc' }, take: 500,
  })
  res.json(rows.map(({ _count, ...u }) => ({ ...u, vehicleCount: _count.vehicles, bookingCount: _count.bookings })))
}))
customersRouter.get('/:id', handler(async (req, res) => {
  const u = await prisma.user.findFirst({ where: { id: idParam(req), role: 'CUSTOMER' }, select: { ...customerSelect, vehicles: true } })
  if (!u) throw notFound('Pelanggan tidak ditemukan.')
  const { _count, ...rest } = u
  res.json({ ...rest, vehicleCount: _count.vehicles, bookingCount: _count.bookings })
}))
customersRouter.put('/:id', handler(async (req, res) => {
  const id = idParam(req)
  if (!(await prisma.user.findFirst({ where: { id, role: 'CUSTOMER' } }))) throw notFound('Pelanggan tidak ditemukan.')
  const u = await prisma.user.update({ where: { id }, data: customerUpdateSchema.parse(req.body), select: customerSelect })
  const { _count, ...rest } = u
  res.json({ ...rest, vehicleCount: _count.vehicles, bookingCount: _count.bookings })
}))
