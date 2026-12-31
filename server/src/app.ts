import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { env } from './config/env.js'
import { errorHandler, notFoundHandler } from './middleware/error.js'
import { authRouter } from './routes/auth.js'
import { vehiclesRouter } from './routes/vehicles.js'
import { serviceTypesRouter, sparePartsRouter } from './routes/catalog.js'
import { bookingsRouter } from './routes/bookings.js'
import { customersRouter, dashboardRouter, invoicesRouter, reportsRouter, settingsRouter } from './routes/misc.js'

export function createApp() {
  const app = express()
  app.use(helmet())
  app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((s) => s.trim()), credentials: true }))
  app.use(express.json({ limit: '100kb' }))

  const api = express.Router()
  api.get('/health', (_req, res) => { res.json({ status: 'ok' }) })
  api.use('/auth', authRouter)
  api.use('/vehicles', vehiclesRouter)
  api.use('/service-types', serviceTypesRouter)
  api.use('/services', serviceTypesRouter)
  api.use('/spare-parts', sparePartsRouter)
  api.use('/bookings', bookingsRouter)
  api.use('/invoices', invoicesRouter)
  api.use('/dashboard', dashboardRouter)
  api.use('/customers', customersRouter)
  api.use('/settings', settingsRouter)
  api.use('/reports', reportsRouter)
  app.use('/api', api)

  app.use(notFoundHandler)
  app.use(errorHandler)
  return app
}
