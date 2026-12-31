import { z } from 'zod'
import { isISODate } from '../utils/dates.js'

const trimmed = (max: number, label: string) => z.string().trim().min(1, `${label} wajib diisi`).max(max, `${label} maksimal ${max} karakter`)
const optionalText = (max: number) => z.string().trim().max(max).optional().nullable().transform((v) => (v ? v : null))
export const isoDate = z.string().refine(isISODate, 'Format tanggal harus YYYY-MM-DD')
const intNonNeg = z.coerce.number().int('Harus bilangan bulat').min(0, 'Tidak boleh negatif')
const money = intNonNeg.max(1_000_000_000, 'Nilai terlalu besar')

export const pageQuery = z.object({
  page: z.coerce.number().int().min(1).optional(),
  pageSize: z.coerce.number().int().min(1).max(100).optional(),
})

// ---- Auth
export const registerSchema = z.object({
  name: trimmed(100, 'Nama'),
  email: z.string().trim().toLowerCase().email('Email tidak valid').max(150),
  phone: z.string().trim().regex(/^[0-9+\-\s]{8,20}$/, 'Nomor telepon tidak valid').optional().or(z.literal('')).transform((v) => v || null),
  password: z.string().min(8, 'Password minimal 8 karakter').max(72, 'Password maksimal 72 karakter'),
})
export const loginSchema = z.object({ email: z.string().trim().toLowerCase().email('Email tidak valid'), password: z.string().min(1, 'Password wajib diisi') })
export const profileSchema = z.object({ name: trimmed(100, 'Nama'), phone: z.string().trim().regex(/^[0-9+\-\s]{8,20}$/, 'Nomor telepon tidak valid').optional().or(z.literal('')).transform((v) => v || null) })
export const passwordSchema = z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(8, 'Password baru minimal 8 karakter').max(72) })

// ---- Vehicles
export const vehicleSchema = z.object({
  plateNumber: z.string().trim().toUpperCase().regex(/^[A-Z]{1,2}\s?\d{1,4}\s?[A-Z]{0,3}$/, 'Format plat nomor tidak valid (contoh: D 1234 ABC)'),
  brand: trimmed(60, 'Merek'),
  model: trimmed(80, 'Model'),
  year: z.coerce.number().int().min(1980, 'Tahun tidak valid').max(new Date().getFullYear() + 1, 'Tahun tidak valid').optional().nullable(),
  type: z.enum(['Motor', 'Mobil']).default('Motor'),
})

// ---- Service types
export const serviceTypeSchema = z.object({
  name: trimmed(120, 'Nama layanan'),
  description: optionalText(2000),
  price: money,
  duration: z.coerce.number().int().min(1, 'Durasi minimal 1 menit').max(1440).optional().nullable(),
  category: z.enum(['Paket', 'Tambahan']).default('Paket'),
  intervalDays: z.coerce.number().int().min(1).max(3650).optional().nullable(),
  isActive: z.boolean().default(true),
})

// ---- Spare parts
export const sparePartSchema = z.object({
  code: z.string().trim().toUpperCase().min(1, 'Kode wajib diisi').max(40),
  name: trimmed(120, 'Nama'),
  category: z.string().trim().min(1).max(60).default('Lainnya'),
  price: money,
  stock: intNonNeg.default(0),
  description: optionalText(2000),
})
export const stockSchema = z.object({ delta: z.coerce.number().int().optional(), stock: intNonNeg.optional() })
  .refine((v) => (v.delta === undefined) !== (v.stock === undefined), 'Isi salah satu: delta atau stock')

// ---- Bookings
export const bookingCreateSchema = z.object({
  vehicleId: z.coerce.number().int().positive(),
  serviceTypeId: z.coerce.number().int().positive(),
  additionalServiceIds: z.array(z.coerce.number().int().positive()).max(10).default([]),
  bookingDate: isoDate,
  session: z.string().trim().min(1, 'Sesi wajib dipilih'),
  complaint: optionalText(1000),
})
export const bookingStatusSchema = z.object({ status: z.enum(['Menunggu', 'Dikerjakan', 'Selesai', 'Dibatalkan']) })
export const bookingUpdateSchema = z.object({
  status: z.enum(['Menunggu', 'Dikerjakan', 'Selesai', 'Dibatalkan']).optional(),
  serviceNotes: optionalText(4000).optional(),
  laborCost: money.optional(),
})
export const bookingDetailSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('service'), serviceTypeId: z.coerce.number().int().positive(), qty: z.coerce.number().int().min(1).max(20).default(1) }),
  z.object({ type: z.literal('part'), sparePartId: z.coerce.number().int().positive(), qty: z.coerce.number().int().min(1).max(100).default(1) }),
])
export const bookingListQuery = pageQuery.extend({
  q: z.string().trim().optional(),
  status: z.enum(['Menunggu', 'Dikerjakan', 'Selesai', 'Dibatalkan']).optional(),
  date: isoDate.optional(),
  from: isoDate.optional(),
  to: isoDate.optional(),
  session: z.string().trim().optional(),
  includeCancelled: z.enum(['1', 'true']).optional(),
})

// ---- Invoices
export const paymentSchema = z.object({
  paymentStatus: z.enum(['Belum Lunas', 'Lunas']),
  paymentMethod: z.string().trim().max(40).optional().nullable().transform((v) => v || null),
})

// ---- Customers (admin)
export const customerUpdateSchema = z.object({
  name: trimmed(100, 'Nama'),
  phone: z.string().trim().regex(/^[0-9+\-\s]{8,20}$/, 'Nomor telepon tidak valid').optional().or(z.literal('')).transform((v) => v || null),
  isActive: z.boolean(),
})

// ---- Settings
const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Format jam HH:MM')
export const workshopSchema = z.object({
  name: trimmed(120, 'Nama bengkel'),
  address: trimmed(255, 'Alamat'),
  phone: trimmed(30, 'Telepon'),
  email: z.string().trim().email('Email tidak valid').optional().or(z.literal('')).transform((v) => v || null),
})
export const operatingHoursSchema = z.array(z.object({ dayOfWeek: z.number().int().min(0).max(6), isOpen: z.boolean(), openTime: hhmm, closeTime: hhmm })).length(7, 'Harus 7 hari')
  .refine((rows) => new Set(rows.map((r) => r.dayOfWeek)).size === 7, 'Hari tidak boleh duplikat')
  .refine((rows) => rows.every((r) => !r.isOpen || r.openTime < r.closeTime), 'Jam tutup harus setelah jam buka')
export const sessionSchema = z.object({
  label: z.string().trim().regex(/^([01]\d|2[0-3]):[0-5]\d - ([01]\d|2[0-3]):[0-5]\d$/, 'Format sesi: 08:00 - 10:00'),
  capacity: z.coerce.number().int().min(1, 'Kapasitas minimal 1').max(100),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
})

// ---- Reports
export const reportQuery = z.object({ from: isoDate.optional(), to: isoDate.optional() })
