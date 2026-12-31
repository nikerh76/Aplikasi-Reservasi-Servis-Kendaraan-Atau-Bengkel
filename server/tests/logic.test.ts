import { test } from 'node:test'
import assert from 'node:assert/strict'
import { computeTotals, isLowStock, isSessionFull } from '../src/utils/pricing.js'
import { addDays, dayOfWeek, isISODate, lastMonths, monthKey, toDateOnly } from '../src/utils/dates.js'
import { bookingCode, canTransition, invoiceNumber, isEditable } from '../src/utils/transitions.js'
import { bookingCreateSchema, operatingHoursSchema, registerSchema, vehicleSchema } from '../src/validators/index.js'

test('total = paket + tambahan + suku cadang + tenaga kerja', () => {
  const t = computeTotals({ packagePrice: 350_000, additional: [{ price: 40_000, qty: 1 }], parts: [{ price: 75_000, qty: 2 }], laborCost: 50_000 })
  assert.equal(t.total, 350_000 + 40_000 + 150_000 + 50_000)
  assert.equal(t.partsCost, 150_000)
})
test('kuota sesi: penuh saat booked >= capacity', () => {
  assert.equal(isSessionFull(4, 5), false)
  assert.equal(isSessionFull(5, 5), true)
  assert.equal(isSessionFull(6, 5), true)
})
test('stok menipis', () => { assert.equal(isLowStock(5), true); assert.equal(isLowStock(6), false) })
test('transisi status', () => {
  assert.equal(canTransition('Menunggu', 'Dikerjakan'), true)
  assert.equal(canTransition('Dikerjakan', 'Selesai'), true)
  assert.equal(canTransition('Menunggu', 'Selesai'), false)
  assert.equal(canTransition('Selesai', 'Dibatalkan'), false)
  assert.equal(canTransition('Dibatalkan', 'Menunggu'), false)
  assert.equal(isEditable('Dikerjakan'), true); assert.equal(isEditable('Selesai'), false)
})
test('kode booking & invoice', () => { assert.equal(bookingCode(7), 'BK-0007'); assert.equal(invoiceNumber(7), 'INV-00007') })
test('helper tanggal', () => {
  assert.equal(isISODate('2026-12-31'), true); assert.equal(isISODate('31-12-2026'), false)
  assert.equal(dayOfWeek('2026-12-31'), 4) // Kamis
  assert.equal(addDays('2026-12-31', 1), '2027-01-01')
  assert.equal(monthKey(toDateOnly('2026-03-15')), '2026-03')
  const m = lastMonths(6, new Date(2026, 11, 31)); assert.equal(m.length, 6); assert.equal(m[5], '2026-12'); assert.equal(m[0], '2026-07')
})
test('validator register: password minimal 8', () => {
  assert.throws(() => registerSchema.parse({ name: 'A', email: 'a@b.co', password: '123' }))
  assert.equal(registerSchema.parse({ name: 'A', email: 'A@B.co', password: '12345678' }).email, 'a@b.co')
})
test('validator kendaraan: plat dinormalisasi & tahun dibatasi', () => {
  assert.equal(vehicleSchema.parse({ plateNumber: 'd 1234 abc', brand: 'Honda', model: 'Beat', year: 2020, type: 'Motor' }).plateNumber, 'D 1234 ABC')
  assert.throws(() => vehicleSchema.parse({ plateNumber: '!!', brand: 'H', model: 'B' }))
  assert.throws(() => vehicleSchema.parse({ plateNumber: 'D 1 A', brand: 'H', model: 'B', year: 1900 }))
})
test('validator booking: tanggal harus ISO', () => {
  assert.throws(() => bookingCreateSchema.parse({ vehicleId: 1, serviceTypeId: 1, bookingDate: 'besok', session: 'x' }))
  assert.equal(bookingCreateSchema.parse({ vehicleId: '1', serviceTypeId: 1, bookingDate: '2027-01-02', session: '08:00 - 10:00' }).additionalServiceIds.length, 0)
})
test('jam operasional: harus 7 hari & tutup setelah buka', () => {
  const ok = Array.from({ length: 7 }, (_, d) => ({ dayOfWeek: d, isOpen: true, openTime: '08:00', closeTime: '17:00' }))
  assert.equal(operatingHoursSchema.parse(ok).length, 7)
  assert.throws(() => operatingHoursSchema.parse(ok.slice(0, 6)))
  assert.throws(() => operatingHoursSchema.parse(ok.map((r) => ({ ...r, closeTime: '07:00' }))))
})
