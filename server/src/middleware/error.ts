import type { ErrorRequestHandler, RequestHandler } from 'express'
import { ZodError } from 'zod'
import { HttpError } from '../utils/http.js'

export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json({ message: `Endpoint ${req.method} ${req.path} tidak ditemukan.` })
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) return void res.status(err.status).json({ message: err.message })
  if (err instanceof ZodError) {
    const errors = err.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
    return void res.status(400).json({ message: errors[0] ? `${errors[0].field ? errors[0].field + ': ' : ''}${errors[0].message}` : 'Data tidak valid.', errors })
  }
  const code = (err as { code?: string }).code
  if (code === 'P2002') return void res.status(409).json({ message: 'Data dengan nilai yang sama sudah ada.' })
  if (code === 'P2025') return void res.status(404).json({ message: 'Data tidak ditemukan.' })
  if (code === 'P2003') return void res.status(409).json({ message: 'Data masih dipakai oleh data lain.' })
  if (err instanceof SyntaxError && 'body' in err) return void res.status(400).json({ message: 'Format JSON tidak valid.' })
  console.error(err)
  res.status(500).json({ message: 'Terjadi kesalahan pada server.' })
}
