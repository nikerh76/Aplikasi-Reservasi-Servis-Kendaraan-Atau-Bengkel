import { useOutletContext } from 'react-router-dom'
import { AdminLayout } from '@/layouts/admin'
import type { NavbarUser } from '@/components/shared'

/**
 * Jembatan ProtectedRoute → AdminLayout (milik Anggota 3, tidak diubah).
 * ProtectedRoute menaruh { user, onLogout } di <Outlet context>; AdminLayout menerimanya lewat props.
 */
export function AdminShell() {
  const ctx = useOutletContext<{ user?: NavbarUser; onLogout?: () => void } | null>()
  return <AdminLayout user={ctx?.user} onLogout={ctx?.onLogout} />
}
