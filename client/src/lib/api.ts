import axios from 'axios'

/**
 * Axios instance bersama. Base URL dari VITE_API_URL (lihat .env.example).
 * KOORDINASI: token auth biasanya diset oleh modul auth (Anggota 1/2).
 * Di sini hanya membaca token dari localStorage key `autocare_token` — ganti sesuai kesepakatan tim.
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('autocare_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
  } catch { /* storage tidak tersedia */ }
  return config
})

export function getErrorMessage(err: unknown, fallback = 'Terjadi kesalahan. Coba lagi.') {
  if (axios.isAxiosError(err)) return (err.response?.data as { message?: string } | undefined)?.message ?? err.message ?? fallback
  return err instanceof Error ? err.message : fallback
}
