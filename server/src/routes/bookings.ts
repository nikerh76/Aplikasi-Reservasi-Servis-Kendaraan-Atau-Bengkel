import { Router } from 'express'
import { adminOnly, authenticate, requireRole } from '../middleware/auth.js'
import { handler, idParam, badRequest } from '../utils/http.js'
import { isISODate } from '../utils/dates.js'
import { bookingCreateSchema, bookingDetailSchema, bookingListQuery, bookingStatusSchema, bookingUpdateSchema } from '../validators/index.js'
import * as svc from '../services/bookings.js'
import { invoiceDto } from '../services/serialize.js'

export const bookingsRouter = Router()
bookingsRouter.use(authenticate)

// Didaftarkan sebelum '/:id'
bookingsRouter.get('/availability', handler(async (req, res) => {
  const date = String(req.query.date ?? '')
  if (!isISODate(date)) throw badRequest('Parameter date wajib berformat YYYY-MM-DD.')
  res.json(await svc.getAvailability(date))
}))

bookingsRouter.get('/', handler(async (req, res) => {
  res.json(await svc.listBookings(req.auth!, bookingListQuery.parse(req.query)))
}))
bookingsRouter.post('/', requireRole('CUSTOMER'), handler(async (req, res) => {
  res.status(201).json(await svc.createBooking(req.auth!, bookingCreateSchema.parse(req.body)))
}))
bookingsRouter.get('/:id', handler(async (req, res) => { res.json(await svc.getBooking(req.auth!, idParam(req))) }))
bookingsRouter.delete('/:id', handler(async (req, res) => { await svc.cancelOwnBooking(req.auth!, idParam(req)); res.status(204).end() }))

bookingsRouter.put('/:id', adminOnly, handler(async (req, res) => { res.json(await svc.updateBooking(idParam(req), bookingUpdateSchema.parse(req.body))) }))
bookingsRouter.put('/:id/status', adminOnly, handler(async (req, res) => { res.json(await svc.changeStatus(idParam(req), bookingStatusSchema.parse(req.body).status)) }))
bookingsRouter.post('/:id/details', adminOnly, handler(async (req, res) => { res.status(201).json(await svc.addDetail(idParam(req), bookingDetailSchema.parse(req.body))) }))
bookingsRouter.delete('/:id/details/:lineId', adminOnly, handler(async (req, res) => { res.json(await svc.removeDetail(idParam(req), String(req.params.lineId))) }))
bookingsRouter.get('/:id/invoice', handler(async (req, res) => {
  const { b, invoice } = await svc.getInvoiceForBooking(req.auth!, idParam(req))
  res.json(invoiceDto(invoice, b))
}))
