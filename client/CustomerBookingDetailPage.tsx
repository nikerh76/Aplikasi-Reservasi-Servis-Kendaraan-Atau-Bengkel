import { api } from '@/lib/api'
import type {
  AuthUser, Booking, BookingInput, CustomerDashboard, Invoice, ServiceType, SessionAvailability, Vehicle, VehicleInput,
} from './types'

/** Endpoint yang dipakai sisi pelanggan. Sesuaikan jika API Anggota 1 berbeda (lihat docs/API-KONTRAK-PELANGGAN.md). */
export const EP = {
  me: '/auth/me',
  login: '/auth/login',
  register: '/auth/register',
  vehicles: '/vehicles',
  dashboardCustomer: '/dashboard/customer',
  bookings: '/bookings',
  availability: '/bookings/availability',
  services: '/service-types',
  invoices: '/invoices',
} as const

/** Buka pembungkus `{ data: ... }` bila ada. */
export function unwrap<T>(payload: unknown): T {
  if (payload && typeof payload === 'object' && !Array.isArray(payload) && 'data' in payload) return (payload as { data: T }).data
  return payload as T
}

/** Ambil array dari bentuk respons umum: [...], {data:[...]}, {items:[...]}, {bookings:[...]}. */
export function toArray<T>(payload: unknown): T[] {
  const p = unwrap<unknown>(payload)
  if (Array.isArray(p)) return p as T[]
  if (p && typeof p === 'object') {
    for (const v of Object.values(p)) if (Array.isArray(v)) return v as T[]
  }
  return []
}

const get = async <T,>(url: string, params?: object) => unwrap<T>((await api.get(url, { params })).data)
const list = async <T,>(url: string, params?: object) => toArray<T>((await api.get(url, { params })).data)
const send = async <T,>(method: 'post' | 'put' | 'delete', url: string, body?: unknown) => unwrap<T>((await api[method](url, body as never)).data)

export interface LoginResult { token: string; user: AuthUser }
export interface RegisterInput { name: string; email: string; phone?: string; password: string }
export const authApi = {
  me: () => get<AuthUser>(EP.me),
  /** Respons: { token, user } (boleh dibungkus { data }). */
  login: (email: string, password: string) => send<LoginResult>('post', EP.login, { email, password }),
  register: (b: RegisterInput) => send<LoginResult | AuthUser>('post', EP.register, b),
}

export const vehicleApi = {
  list: () => list<Vehicle>(EP.vehicles),
  create: (b: VehicleInput) => send<Vehicle>('post', EP.vehicles, b),
  update: (id: number, b: VehicleInput) => send<Vehicle>('put', `${EP.vehicles}/${id}`, b),
  remove: (id: number) => send<void>('delete', `${EP.vehicles}/${id}`),
}

export const customerDashboardApi = { get: () => get<CustomerDashboard>(EP.dashboardCustomer) }

export const bookingApi = {
  /** Backend hanya mengembalikan booking milik pelanggan yang login. */
  list: (params?: { date?: string }) => list<Booking>(EP.bookings, params),
  get: (id: number | string) => get<Booking>(`${EP.bookings}/${id}`),
  /** Kuota sesi divalidasi backend (penuh → 409). */
  create: (b: BookingInput) => send<Booking>('post', EP.bookings, b),
  /** Pelanggan hanya boleh membatalkan saat status Menunggu. */
  remove: (id: number) => send<void>('delete', `${EP.bookings}/${id}`),
  availability: (date: string) => list<SessionAvailability>(EP.availability, { date }),
}

/** Daftar paket & layanan tambahan untuk form booking (hanya baca). */
export const serviceApi = { list: () => list<ServiceType>(EP.services) }

export const invoiceApi = { list: () => list<Invoice>(EP.invoices) }
