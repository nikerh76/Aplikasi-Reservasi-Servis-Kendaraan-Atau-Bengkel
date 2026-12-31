import { prisma } from '../lib/prisma.js'
import { conflict, notFound } from '../utils/http.js'

export async function getSettings() {
  const [workshop, hours, sessions] = await Promise.all([
    prisma.workshopSetting.findUnique({ where: { id: 1 } }),
    prisma.operatingHour.findMany({ orderBy: { dayOfWeek: 'asc' } }),
    prisma.workshopSession.findMany({ orderBy: { sortOrder: 'asc' } }),
  ])
  return { workshop, operatingHours: hours, sessions }
}
export const saveWorkshop = (d: { name: string; address: string; phone: string; email: string | null }) =>
  prisma.workshopSetting.upsert({ where: { id: 1 }, create: { id: 1, ...d }, update: d })

export async function saveHours(rows: Array<{ dayOfWeek: number; isOpen: boolean; openTime: string; closeTime: string }>) {
  await prisma.$transaction(rows.map((r) => prisma.operatingHour.upsert({ where: { dayOfWeek: r.dayOfWeek }, create: r, update: r })))
  return prisma.operatingHour.findMany({ orderBy: { dayOfWeek: 'asc' } })
}
type SessionData = { label: string; capacity: number; sortOrder: number; isActive: boolean }
export const createSession = (d: SessionData) => prisma.workshopSession.create({ data: d })
export async function updateSession(id: number, d: SessionData) {
  if (!(await prisma.workshopSession.findUnique({ where: { id } }))) throw notFound('Sesi tidak ditemukan.')
  return prisma.workshopSession.update({ where: { id }, data: d })
}
export async function deleteSession(id: number) {
  const used = await prisma.booking.count({ where: { sessionId: id } })
  if (used > 0) throw conflict('Sesi sudah dipakai booking. Nonaktifkan saja, jangan dihapus.')
  await prisma.workshopSession.delete({ where: { id } })
}
