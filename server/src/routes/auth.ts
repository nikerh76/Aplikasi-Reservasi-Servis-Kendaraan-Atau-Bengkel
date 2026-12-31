import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { prisma } from '../lib/prisma.js'
import { authenticate, signToken } from '../middleware/auth.js'
import { handler, HttpError, conflict, badRequest } from '../utils/http.js'
import { loginSchema, passwordSchema, profileSchema, registerSchema } from '../validators/index.js'
import { userDto } from '../services/serialize.js'

export const authRouter = Router()

authRouter.post('/register', handler(async (req, res) => {
  const d = registerSchema.parse(req.body)
  if (await prisma.user.findUnique({ where: { email: d.email } })) throw conflict('Email sudah terdaftar.')
  const user = await prisma.user.create({ data: { name: d.name, email: d.email, phone: d.phone, passwordHash: await bcrypt.hash(d.password, 10), role: 'CUSTOMER' } })
  res.status(201).json({ token: signToken({ sub: user.id, role: user.role }), user: userDto(user) })
}))

// Pesan error sengaja sama untuk email/password salah agar akun tidak bisa ditebak.
authRouter.post('/login', handler(async (req, res) => {
  const d = loginSchema.parse(req.body)
  const user = await prisma.user.findUnique({ where: { email: d.email } })
  const ok = user ? await bcrypt.compare(d.password, user.passwordHash) : false
  if (!user || !ok) throw new HttpError(401, 'Email atau password salah.')
  if (!user.isActive) throw new HttpError(403, 'Akun Anda dinonaktifkan. Hubungi bengkel.')
  res.json({ token: signToken({ sub: user.id, role: user.role }), user: userDto(user) })
}))

authRouter.get('/me', authenticate, handler(async (req, res) => {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: req.auth!.id } })
  res.json(userDto(user))
}))

authRouter.put('/me', authenticate, handler(async (req, res) => {
  const d = profileSchema.parse(req.body)
  res.json(userDto(await prisma.user.update({ where: { id: req.auth!.id }, data: d })))
}))

authRouter.put('/password', authenticate, handler(async (req, res) => {
  const d = passwordSchema.parse(req.body)
  const user = await prisma.user.findUniqueOrThrow({ where: { id: req.auth!.id } })
  if (!(await bcrypt.compare(d.currentPassword, user.passwordHash))) throw badRequest('Password saat ini salah.')
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(d.newPassword, 10) } })
  res.json({ ok: true })
}))
