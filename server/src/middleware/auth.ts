import type { RequestHandler } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { prisma } from '../lib/prisma.js'
import { handler, HttpError } from '../utils/http.js'

export interface JwtPayload { sub: number; role: 'ADMIN' | 'CUSTOMER' }

export const signToken = (p: JwtPayload) =>
  jwt.sign({ role: p.role }, env.JWT_SECRET, { subject: String(p.sub), expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] })

/** Wajib login. Mengisi req.auth dari token + memastikan akun masih ada & aktif. */
export const authenticate: RequestHandler = handler(async (req, _res, next) => {
  const token = (req.headers.authorization ?? '').replace(/^Bearer\s+/i, '')
  if (!token) throw new HttpError(401, 'Sesi tidak valid. Silakan login kembali.')
  let sub: number
  try { sub = Number(jwt.verify(token, env.JWT_SECRET).sub) } catch { throw new HttpError(401, 'Sesi berakhir. Silakan login kembali.') }
  const user = await prisma.user.findUnique({ where: { id: sub }, select: { id: true, role: true, isActive: true } })
  if (!user || !user.isActive) throw new HttpError(401, 'Akun tidak ditemukan atau dinonaktifkan.')
  req.auth = { id: user.id, role: user.role }
  next()
})

/** Batasi ke role tertentu. Pakai setelah authenticate. */
export const requireRole = (...roles: Array<'ADMIN' | 'CUSTOMER'>): RequestHandler => (req, _res, next) => {
  if (!req.auth || !roles.includes(req.auth.role)) return next(new HttpError(403, 'Anda tidak berhak mengakses fitur ini.'))
  next()
}
export const adminOnly = requireRole('ADMIN')
export const isAdmin = (req: { auth?: { role: string } }) => req.auth?.role === 'ADMIN'
