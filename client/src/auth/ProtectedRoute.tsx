import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { LoadingSpinner } from '@/components/shared'
import { homeFor, isAdminRole, useAuth } from './AuthContext'

/**
 * Pelindung rute. Belum login → /login (menyimpan asal). Role tidak cocok → beranda role-nya sendiri.
 * Merender <Outlet context={{ user, onLogout }} /> yang dibaca AdminLayout / CustomerLayout.
 */
export function ProtectedRoute({ role }: { role: 'admin' | 'customer' }) {
  const { user, loading, logout } = useAuth()
  const loc = useLocation()
  if (loading) return <div className="flex min-h-screen items-center justify-center bg-canvas"><LoadingSpinner /></div>
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />
  if (isAdminRole(user.role) !== (role === 'admin')) return <Navigate to={homeFor(user)} replace />
  const label = role === 'admin' ? 'Admin & Kepala Mekanik' : 'Pelanggan'
  return <Outlet context={{ user: { name: user.name, role: label }, onLogout: logout }} />
}
