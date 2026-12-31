import bcrypt from 'bcryptjs'
import 'dotenv/config'
import { prisma } from '../src/lib/prisma.js'
import { env } from '../src/config/env.js'
import { addDays, toDateOnly, todayISO } from '../src/utils/dates.js'
import { bookingCode, invoiceNumber } from '../src/utils/transitions.js'
import { computeTotals } from '../src/utils/pricing.js'

const SESSIONS = ['08:00 - 10:00', '10:00 - 12:00', '13:00 - 15:00', '15:00 - 17:00']
const PACKAGES = [
  { name: 'Servis Ringan', price: 150_000, duration: 60, intervalDays: 90, description: 'Pemeriksaan umum, ganti oli, dan cek rem.' },
  { name: 'Servis Berkala', price: 350_000, duration: 120, intervalDays: 180, description: 'Servis rutin sesuai jadwal pabrikan.' },
  { name: 'Servis Besar', price: 750_000, duration: 240, intervalDays: 365, description: 'Pembongkaran dan pemeriksaan menyeluruh.' },
  { name: 'Ganti Oli', price: 80_000, duration: 30, intervalDays: 60, description: 'Ganti oli mesin dan filter oli.' },
]
const EXTRAS = [
  { name: 'Cuci Kendaraan', price: 40_000, duration: 30, intervalDays: null },
  { name: 'Tune Up', price: 200_000, duration: 90, intervalDays: 120 },
  { name: 'Spooring & Balancing', price: 180_000, duration: 60, intervalDays: 180 },
  { name: 'Servis AC', price: 250_000, duration: 90, intervalDays: 365 },
]
const PARTS = [
  { code: 'OLI-10W40', name: 'Oli Mesin 10W-40 (1L)', category: 'Oli', price: 75_000, stock: 40 },
  { code: 'FLT-OLI', name: 'Filter Oli', category: 'Filter', price: 45_000, stock: 25 },
  { code: 'FLT-UDR', name: 'Filter Udara', category: 'Filter', price: 60_000, stock: 18 },
  { code: 'BRK-PAD-F', name: 'Kampas Rem Depan', category: 'Rem', price: 220_000, stock: 12 },
  { code: 'BRK-PAD-R', name: 'Kampas Rem Belakang', category: 'Rem', price: 180_000, stock: 4 },
  { code: 'BUSI-NGK', name: 'Busi NGK', category: 'Kelistrikan', price: 35_000, stock: 60 },
  { code: 'ACC-12V', name: 'Aki 12V 45Ah', category: 'Kelistrikan', price: 850_000, stock: 3 },
  { code: 'WIPER-18', name: 'Wiper 18 inci', category: 'Aksesori', price: 55_000, stock: 20 },
]

async function main() {
  // Admin — kredensial dari .env, tidak di-hardcode di kode frontend.
  const email = env.ADMIN_EMAIL.toLowerCase()
  const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 10)
  await prisma.user.upsert({
    where: { email }, update: { role: 'ADMIN', passwordHash, isActive: true },
    create: { name: 'Admin AutoCare', email, phone: '081200000000', passwordHash, role: 'ADMIN' },
  })

  await prisma.workshopSetting.upsert({
    where: { id: 1 }, update: {},
    create: { id: 1, name: 'AutoCare Garut', address: 'Jl. Raya Tarogong No. 1, Garut, Jawa Barat', phone: '081200000000', email: 'halo@autocare.test' },
  })
  for (let d = 0; d < 7; d++) {
    await prisma.operatingHour.upsert({ where: { dayOfWeek: d }, update: {}, create: { dayOfWeek: d, isOpen: d !== 0, openTime: '08:00', closeTime: '17:00' } })
  }
  for (const [i, label] of SESSIONS.entries()) {
    await prisma.workshopSession.upsert({ where: { label }, update: {}, create: { label, capacity: 5, sortOrder: i } })
  }
  for (const p of PACKAGES) {
    if (!(await prisma.serviceType.findFirst({ where: { name: p.name } }))) await prisma.serviceType.create({ data: { ...p, category: 'Paket' } })
  }
  for (const e of EXTRAS) {
    if (!(await prisma.serviceType.findFirst({ where: { name: e.name } }))) await prisma.serviceType.create({ data: { ...e, category: 'Tambahan' } })
  }
  for (const p of PARTS) await prisma.sparePart.upsert({ where: { code: p.code }, update: {}, create: p })

  if (process.env.SEED_DEMO === 'false') return console.log('Seed dasar selesai (tanpa data demo).')
  if ((await prisma.user.count({ where: { role: 'CUSTOMER' } })) > 0) return console.log('Seed dasar selesai (data demo sudah ada, dilewati).')

  // Data demo deterministik
  const pw = await bcrypt.hash('Demo12345!', 10)
  const customers = await Promise.all([
    ['Budi Santoso', 'budi@demo.test', '081311110001', 'D 1234 ABC', 'Honda', 'Beat', 2020, 'Motor'],
    ['Siti Rahma', 'siti@demo.test', '081311110002', 'D 5678 XYZ', 'Toyota', 'Avanza', 2019, 'Mobil'],
    ['Andi Pratama', 'andi@demo.test', '081311110003', 'D 9012 KLM', 'Yamaha', 'NMAX', 2022, 'Motor'],
  ].map(async ([name, mail, phone, plate, brand, model, year, type]) => {
    const u = await prisma.user.create({ data: { name: name as string, email: mail as string, phone: phone as string, passwordHash: pw, role: 'CUSTOMER' } })
    const v = await prisma.vehicle.create({ data: { userId: u.id, plateNumber: plate as string, brand: brand as string, model: model as string, year: year as number, type: type as string } })
    return { u, v }
  }))
  const [pkgs, sessions] = await Promise.all([prisma.serviceType.findMany({ where: { category: 'Paket' }, orderBy: { id: 'asc' } }), prisma.workshopSession.findMany({ orderBy: { sortOrder: 'asc' } })])
  const oil = await prisma.sparePart.findUniqueOrThrow({ where: { code: 'OLI-10W40' } })
  const today = todayISO()
  const plan: Array<{ c: number; pkg: number; ses: number; off: number; status: string }> = [
    { c: 0, pkg: 0, ses: 0, off: -40, status: 'Selesai' }, { c: 1, pkg: 1, ses: 1, off: -20, status: 'Selesai' },
    { c: 2, pkg: 3, ses: 2, off: -5, status: 'Selesai' }, { c: 0, pkg: 1, ses: 0, off: 0, status: 'Dikerjakan' },
    { c: 1, pkg: 0, ses: 1, off: 0, status: 'Menunggu' }, { c: 2, pkg: 2, ses: 3, off: 2, status: 'Menunggu' },
    { c: 0, pkg: 3, ses: 2, off: 4, status: 'Dibatalkan' },
  ]
  for (const p of plan) {
    const { u, v } = customers[p.c]
    const pkg = pkgs[p.pkg]
    const b = await prisma.booking.create({
      data: {
        code: `TMP-${Math.random().toString(36).slice(2, 10)}`, userId: u.id, vehicleId: v.id, serviceTypeId: pkg.id, sessionId: sessions[p.ses].id,
        bookingDate: toDateOnly(addDays(today, p.off)), status: p.status, complaint: 'Servis rutin.',
        laborCost: p.status === 'Selesai' ? 50_000 : 0, serviceNotes: p.status === 'Selesai' ? 'Pengerjaan selesai, kondisi baik.' : null,
        details: { create: [{ kind: 'package', serviceTypeId: pkg.id, name: pkg.name, price: pkg.price, qty: 1 }] },
        parts: p.status === 'Selesai' ? { create: [{ sparePartId: oil.id, name: oil.name, price: oil.price, qty: 1 }] } : undefined,
      },
    })
    await prisma.booking.update({ where: { id: b.id }, data: { code: bookingCode(b.id) } })
    if (p.status === 'Selesai') {
      const total = computeTotals({ packagePrice: pkg.price, additional: [], parts: [{ price: oil.price, qty: 1 }], laborCost: 50_000 }).total
      await prisma.invoice.create({ data: { bookingId: b.id, invoiceNumber: invoiceNumber(b.id), totalAmount: total, paymentStatus: 'Lunas', paymentMethod: 'Tunai', paidAt: new Date(), issuedAt: toDateOnly(addDays(today, p.off)) } })
    }
  }
  console.log('Seed selesai. Admin:', email, '| Demo customer: budi@demo.test / Demo12345!')
}

main().catch((e) => { console.error(e); process.exit(1) }).finally(() => prisma.$disconnect())
