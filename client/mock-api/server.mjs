// MOCK API untuk pengembangan frontend — BUKAN backend sungguhan (itu bagian Anggota 1).
// Mengikuti docs/API-KONTRAK-PELANGGAN.md. Data hanya di memori (hilang saat restart).
// Jalankan: npm run mock   (port 5000, sama dengan VITE_API_URL default)
import http from 'node:http'
import { randomUUID } from 'node:crypto'

const PORT = process.env.PORT || 5000
const SESSIONS = [
  { session: '08:00 - 10:00', capacity: 3 },
  { session: '10:00 - 12:00', capacity: 3 },
  { session: '13:00 - 15:00', capacity: 2 },
  { session: '15:00 - 17:00', capacity: 2 },
]
const users = [
  { id: 1, name: 'Admin AutoCare', email: 'admin@autocare.com', password: 'admin123', role: 'admin', phone: '0800000000' },
  { id: 2, name: 'Hilma Demo', email: 'hilma@demo.com', password: 'hilma123', role: 'customer', phone: '081234567890' },
]
const services = [
  { id: 1, name: 'Servis Berkala', description: 'Ganti oli, cek rem, rantai, dan kelistrikan.', price: 150000, duration: 60, category: 'Paket', isActive: true },
  { id: 2, name: 'Servis Besar', description: 'Overhaul mesin dan pengecekan menyeluruh.', price: 450000, duration: 180, category: 'Paket', isActive: true },
  { id: 3, name: 'Tune Up', description: 'Setel karburator/injeksi dan busi.', price: 120000, duration: 45, category: 'Paket', isActive: true },
  { id: 4, name: 'Cuci Kendaraan', price: 25000, duration: 20, category: 'Tambahan', isActive: true },
  { id: 5, name: 'Ganti Kampas Rem', price: 80000, duration: 30, category: 'Tambahan', isActive: true },
]
let vehicles = [], bookings = [], invoices = []
let seq = { vehicle: 1, booking: 1, invoice: 1 }
const tokens = new Map()

// ---- Data demo (hanya mock): beberapa pelanggan + booking 6 bulan terakhir agar dashboard admin ada isinya.
// Matikan dengan NO_SEED=1 npm run mock
function seedDemo() {
  const names = ['Budi Santoso', 'Siti Rahmawati', 'Dewi Lestari', 'Fajar Nugroho']
  names.forEach((name, i) => users.push({ id: 3 + i, name, email: `demo${i + 1}@demo.com`, password: 'demo123', role: 'customer', phone: `08123000${i}00` }))
  const bikes = [['Honda', 'Beat', 'B 1234 ABC'], ['Yamaha', 'NMAX', 'D 5678 XYZ'], ['Suzuki', 'Satria F150', 'F 9012 KLM'], ['Honda', 'Vario 125', 'B 3456 DEF']]
  bikes.forEach(([brand, model, plateNumber], i) => vehicles.push({ id: seq.vehicle++, userId: 3 + i, brand, model, plateNumber, year: 2019 + i }))
  const now = new Date(); const pad = (n) => String(n).padStart(2, '0')
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  const add = (daysAgo, i, status) => {
    const d = new Date(now); d.setDate(d.getDate() - daysAgo)
    const pkg = services[i % 3]; const extras = i % 4 === 0 ? [services[3]] : []
    const b = { id: seq.booking++, userId: 3 + (i % 4), vehicleId: 1 + (i % 4), status, bookingDate: iso(d), session: SESSIONS[i % 4].session, complaint: i % 2 ? 'Mesin kurang halus' : null,
      _pkg: pkg, _extras: extras, createdAt: d.toISOString() }
    bookings.push(b)
    if (status === 'Selesai') invoices.push({ id: seq.invoice++, invoiceNumber: `INV-${String(seq.invoice - 1).padStart(5, '0')}`, issuedAt: d.toISOString(), bookingId: b.id, paymentStatus: i % 3 ? 'Lunas' : 'Belum Lunas' })
  }
  for (let i = 0; i < 22; i++) add(8 + i * 7, i, 'Selesai')       // ± 5 bulan ke belakang
  add(3, 22, 'Selesai'); add(2, 23, 'Selesai'); add(1, 24, 'Dikerjakan')
  add(0, 25, 'Dikerjakan'); add(0, 26, 'Menunggu'); add(0, 27, 'Menunggu')
}
if (!process.env.NO_SEED) seedDemo()

const send = (res, code, body) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS' }); res.end(body === undefined ? '' : JSON.stringify(body)) }
const readBody = (req) => new Promise((r) => { let d = ''; req.on('data', (c) => (d += c)); req.on('end', () => { try { r(d ? JSON.parse(d) : {}) } catch { r({}) } }) })
const pub = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, phone: u.phone })
const isAdmin = (u) => u.role === 'admin'

function expand(b) {
  const lines = [{ kind: 'service', name: b._pkg.name, qty: 1, price: b._pkg.price, subtotal: b._pkg.price }]
  b._extras.forEach((e) => lines.push({ kind: 'service', name: e.name, qty: 1, price: e.price, subtotal: e.price }))
  const u = users.find((x) => x.id === b.userId)
  return {
    id: b.id, code: `BK-${String(b.id).padStart(4, '0')}`, status: b.status, bookingDate: b.bookingDate, session: b.session, complaint: b.complaint,
    customer: { id: u.id, name: u.name, phone: u.phone, email: u.email }, vehicle: vehicles.find((v) => v.id === b.vehicleId),
    servicePackage: { id: b._pkg.id, name: b._pkg.name, price: b._pkg.price }, lines, serviceNotes: b.serviceNotes,
    totalAmount: lines.reduce((s, l) => s + l.subtotal, 0), createdAt: b.createdAt,
  }
}

http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204)
  const url = new URL(req.url, `http://${req.headers.host}`)
  const path = url.pathname.replace(/^\/api/, '')
  const body = ['POST', 'PUT'].includes(req.method) ? await readBody(req) : {}
  console.log(req.method, path)

  if (req.method === 'POST' && path === '/auth/login') {
    const u = users.find((x) => x.email === body.email && x.password === body.password)
    if (!u) return send(res, 401, { message: 'Email atau password salah.' })
    const token = randomUUID(); tokens.set(token, u.id); return send(res, 200, { token, user: pub(u) })
  }
  if (req.method === 'POST' && path === '/auth/register') {
    if (users.some((x) => x.email === body.email)) return send(res, 409, { message: 'Email sudah terdaftar.' })
    const u = { id: users.length + 1, name: body.name, email: body.email, phone: body.phone, password: body.password, role: 'customer' }
    users.push(u); return send(res, 201, pub(u))
  }

  const uid = tokens.get((req.headers.authorization || '').replace('Bearer ', ''))
  const me = users.find((u) => u.id === uid)
  if (!me) return send(res, 401, { message: 'Sesi tidak valid. Silakan login kembali.' })

  if (req.method === 'GET' && path === '/auth/me') return send(res, 200, pub(me))
  if (path === '/service-types' && req.method === 'GET') return send(res, 200, services)

  if (path === '/vehicles' || path.startsWith('/vehicles/')) {
    const id = Number(path.split('/')[2])
    if (req.method === 'GET') return send(res, 200, vehicles.filter((v) => v.userId === me.id))
    if (req.method === 'POST') { const v = { ...body, id: seq.vehicle++, userId: me.id }; vehicles.push(v); return send(res, 201, v) }
    const v = vehicles.find((x) => x.id === id && x.userId === me.id)
    if (!v) return send(res, 404, { message: 'Kendaraan tidak ditemukan.' })
    if (req.method === 'PUT') return send(res, 200, Object.assign(v, body, { id, userId: me.id }))
    if (req.method === 'DELETE') {
      if (bookings.some((b) => b.vehicleId === id && b.status !== 'Selesai')) return send(res, 400, { message: 'Kendaraan masih punya booking aktif.' })
      vehicles = vehicles.filter((x) => x.id !== id); return send(res, 200, {})
    }
  }

  if (path === '/bookings/availability' && req.method === 'GET') {
    const d = url.searchParams.get('date')
    return send(res, 200, SESSIONS.map((s) => ({ ...s, booked: bookings.filter((b) => b.bookingDate === d && b.session === s.session).length })))
  }

  if (path === '/bookings' && req.method === 'GET') return send(res, 200, bookings.filter((b) => isAdmin(me) || b.userId === me.id).map(expand))
  if (path === '/bookings' && req.method === 'POST') {
    const slot = SESSIONS.find((s) => s.session === body.session)
    const taken = bookings.filter((b) => b.bookingDate === body.bookingDate && b.session === body.session).length
    if (!slot) return send(res, 400, { message: 'Sesi tidak valid.' })
    if (taken >= slot.capacity) return send(res, 409, { message: 'Kuota sesi ini sudah penuh. Pilih sesi lain.' })
    if (!vehicles.some((v) => v.id === body.vehicleId && v.userId === me.id)) return send(res, 400, { message: 'Kendaraan tidak valid.' })
    const pkg = services.find((s) => s.id === body.serviceTypeId)
    const b = { id: seq.booking++, userId: me.id, vehicleId: body.vehicleId, status: 'Menunggu', bookingDate: body.bookingDate, session: body.session, complaint: body.complaint ?? null, _pkg: pkg, _extras: services.filter((s) => (body.additionalServiceIds ?? []).includes(s.id)), createdAt: new Date().toISOString() }
    bookings.push(b); return send(res, 201, expand(b))
  }
  if (path.startsWith('/bookings/')) {
    const id = Number(path.split('/')[2])
    const b = bookings.find((x) => x.id === id && (isAdmin(me) || x.userId === me.id))
    if (!b) return send(res, 404, { message: 'Booking tidak ditemukan.' })
    if (req.method === 'GET') return send(res, 200, expand(b))
    if (req.method === 'PUT') { // dev: ubah status agar alur Dikerjakan/Selesai + invoice bisa dicoba
      if (body.status) b.status = body.status
      if (body.serviceNotes !== undefined) b.serviceNotes = body.serviceNotes
      if (b.status === 'Selesai' && !invoices.some((i) => i.bookingId === b.id)) invoices.push({ id: seq.invoice++, invoiceNumber: `INV-${String(seq.invoice - 1).padStart(5, '0')}`, issuedAt: new Date().toISOString(), bookingId: b.id, paymentStatus: 'Belum Lunas' })
      return send(res, 200, expand(b))
    }
    if (req.method === 'DELETE') {
      if (b.status !== 'Menunggu') return send(res, 400, { message: 'Hanya booking berstatus Menunggu yang dapat dibatalkan.' })
      bookings = bookings.filter((x) => x.id !== id); return send(res, 200, {})
    }
  }

  if (path === '/dashboard/admin' && req.method === 'GET') {
    if (!isAdmin(me)) return send(res, 403, { message: 'Hanya admin yang boleh mengakses.' })
    const all = bookings.map(expand); const pad = (n) => String(n).padStart(2, '0'); const now = new Date()
    const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`, ym = today.slice(0, 7)
    const monthly = Array.from({ length: 6 }, (_, k) => { const m = new Date(now.getFullYear(), now.getMonth() - (5 - k), 1); const month = `${m.getFullYear()}-${pad(m.getMonth() + 1)}`
      const inM = all.filter((b) => b.bookingDate.startsWith(month)); return { month, bookings: inM.length, revenue: inM.filter((b) => b.status === 'Selesai').reduce((s, b) => s + b.totalAmount, 0) } })
    const sum = (l) => l.reduce((s, b) => s + b.totalAmount, 0), done = all.filter((b) => b.status === 'Selesai')
    return send(res, 200, {
      totalCustomers: users.filter((u) => u.role === 'customer').length, totalVehicles: vehicles.length,
      bookingsToday: all.filter((b) => b.bookingDate === today).length,
      pendingBookings: all.filter((b) => b.status === 'Menunggu').length, inProgressBookings: all.filter((b) => b.status === 'Dikerjakan').length, completedBookings: done.length,
      revenueThisMonth: sum(done.filter((b) => b.bookingDate.startsWith(ym))), totalRevenue: sum(done), monthly,
      recentBookings: [...all].sort((a, b) => b.id - a.id).slice(0, 8),
    })
  }
  if (path === '/dashboard/customer' && req.method === 'GET') {
    const mine = bookings.filter((b) => b.userId === me.id)
    return send(res, 200, {
      totalVehicles: vehicles.filter((v) => v.userId === me.id).length,
      activeBookings: mine.filter((b) => b.status !== 'Selesai').length,
      completedServices: mine.filter((b) => b.status === 'Selesai').length,
      nextServiceDate: null, nextServiceNote: null,
      upcomingBookings: mine.filter((b) => b.status !== 'Selesai').map(expand),
    })
  }
  if (path === '/invoices' && req.method === 'GET') {
    return send(res, 200, invoices.map((i) => ({ i, b: bookings.find((x) => x.id === i.bookingId) })).filter(({ b }) => b && (isAdmin(me) || b.userId === me.id))
      .map(({ i, b }) => { const e = expand(b); return { id: i.id, invoiceNumber: i.invoiceNumber, issuedAt: i.issuedAt, totalAmount: e.totalAmount, paymentStatus: i.paymentStatus, booking: e } }))
  }
  send(res, 404, { message: `Endpoint ${req.method} ${path} tidak ada di mock.` })
}).listen(PORT, () => console.log(`Mock API AutoCare di http://localhost:${PORT}/api\n  admin    : admin@autocare.com / admin123\n  pelanggan: hilma@demo.com / hilma123`))
