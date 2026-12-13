import { BarChart3, CalendarDays, CalendarCheck, Car, LayoutDashboard, Receipt, Settings, Users, Wrench, Boxes } from 'lucide-react'
import type { SidebarItem } from '@/components/shared'

/** Satu-satunya sumber daftar menu admin (urutan sama dengan desain Stitch). */
export const ADMIN_BASE = '/admin'

export const adminNavItems: SidebarItem[] = [
  { label: 'Dashboard', to: `${ADMIN_BASE}`, icon: LayoutDashboard, end: true },
  { label: 'Jadwal Hari Ini', to: `${ADMIN_BASE}/jadwal`, icon: CalendarDays },
  { label: 'Manajemen Booking', to: `${ADMIN_BASE}/booking`, icon: CalendarCheck },
  { label: 'Pelanggan', to: `${ADMIN_BASE}/pelanggan`, icon: Users },
  { label: 'Layanan', to: `${ADMIN_BASE}/layanan`, icon: Wrench },
  { label: 'Suku Cadang', to: `${ADMIN_BASE}/suku-cadang`, icon: Boxes },
  { label: 'Invoice', to: `${ADMIN_BASE}/invoice`, icon: Receipt },
  { label: 'Laporan', to: `${ADMIN_BASE}/laporan`, icon: BarChart3 },
  { label: 'Pengaturan Bengkel', to: `${ADMIN_BASE}/pengaturan`, icon: Settings },
]

export const adminBrand = { name: 'AutoCare', subtitle: 'Admin & Kepala Mekanik', icon: Car }
