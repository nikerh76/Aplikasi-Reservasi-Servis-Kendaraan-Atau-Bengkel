import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import axios from 'axios'
import { api, TOKEN_KEY } from '@/lib/api'
import { authApi, type RegisterInput } from '@/api/services'
import type { AuthUser } from '@/api/types'

export const isAdminRole = (role?: string) => /admin|mekanik/i.test(role ?? '')
/** Beranda sesuai role. */
export const homeFor = (u?: AuthUser | null) => (isAdminRole(u?.role) ? '/admin' : '/app')

const read = () => { try { return localStorage.getItem(TOKEN_KEY) } catch { return null } }
const write = (t: string | null) => { try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY) } catch { /* storage tidak tersedia */ } }

interface AuthState {
  user: AuthUser | null
  /** true selama sesi dipulihkan dari token */
  loading: boolean
  login: (email: string, password: string) => Promise<AuthUser>
  register: (b: RegisterInput) => Promise<AuthUser>
  logout: () => void
}
const Ctx = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(() => !!read())

  useEffect(() => {
    if (!read()) return
    let alive = true
    authApi.me().then((u) => alive && setUser(u))
      // Hanya hapus token bila server menolaknya (401/403); gangguan jaringan tidak boleh menghapus sesi.
      .catch((e) => { if (axios.isAxiosError(e) && (e.response?.status === 401 || e.response?.status === 403)) write(null) })
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [])

  // Token kedaluwarsa/ditolak di tengah pemakaian → keluar otomatis (ProtectedRoute mengarahkan ke /login).
  useEffect(() => {
    const id = api.interceptors.response.use((r) => r, (err) => {
      const url: string = err?.config?.url ?? ''
      if (axios.isAxiosError(err) && err.response?.status === 401 && read() && !url.includes('/auth/login')) { write(null); setUser(null) }
      return Promise.reject(err)
    })
    return () => api.interceptors.response.eject(id)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const r = await authApi.login(email, password)
    write(r.token); setUser(r.user); return r.user
  }, [])

  const register = useCallback(async (b: RegisterInput) => {
    await authApi.register(b)
    return login(b.email, b.password) // langsung masuk setelah daftar
  }, [login])

  const logout = useCallback(() => { write(null); setUser(null) }, [])

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading, login, register, logout])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useAuth harus di dalam <AuthProvider>')
  return c
}
