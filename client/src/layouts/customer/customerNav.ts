import { Car, CalendarPlus, History, LayoutDashboard, Receipt } from 'lucide-react'
import type { SidebarItem } from '@/components/shared'

export const CUSTOMER_BASE = '/app'

export const customerNavItems: SidebarItem[] = [
  { label: 'Dashboard', to: CUSTOMER_BASE, icon: LayoutDashboard, end: true },
  { label: 'Garasi Saya', to: `${CUSTOMER_BASE}/garasi`, icon: Car },
  { label: 'Booking Servis', to: `${CUSTOMER_BASE}/booking`, icon: CalendarPlus },
  { label: 'Riwayat Servis', to: `${CUSTOMER_BASE}/riwayat`, icon: History },
  { label: 'Invoice', to: `${CUSTOMER_BASE}/invoice`, icon: Receipt },
]
export const customerBrand = { name: 'AutoCare', subtitle: 'Area Pelanggan', icon: Car }
