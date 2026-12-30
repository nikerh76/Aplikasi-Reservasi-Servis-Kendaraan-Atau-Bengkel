import { api } from '@/lib/api'
import { unwrap } from '@/api/services'
import type { AdminDashboard } from './types'

/** Endpoint admin. Sesuaikan bila API Anggota 1 berbeda (cukup ubah file ini + types.ts). */
export const ADMIN_EP = {
  dashboard: '/dashboard/admin',
} as const

export const adminDashboardApi = {
  get: async () => unwrap<AdminDashboard>((await api.get(ADMIN_EP.dashboard)).data),
}
