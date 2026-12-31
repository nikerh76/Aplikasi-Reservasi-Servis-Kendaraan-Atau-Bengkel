const pad = (n: number) => String(n).padStart(2, '0')

/** Tanggal lokal server dalam format YYYY-MM-DD. */
export const todayISO = (now = new Date()) => `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`

export const isISODate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s))

/** 'YYYY-MM-DD' → Date (UTC tengah malam), cocok untuk kolom DATE. */
export const toDateOnly = (iso: string) => new Date(`${iso}T00:00:00.000Z`)
export const fromDateOnly = (d: Date) => d.toISOString().slice(0, 10)

/** 0 = Minggu ... 6 = Sabtu, untuk 'YYYY-MM-DD' (tidak tergantung zona waktu). */
export const dayOfWeek = (iso: string) => toDateOnly(iso).getUTCDay()

export const monthKey = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`

/** n bulan terakhir termasuk bulan ini, urut lama → baru. */
export function lastMonths(n: number, now = new Date()): string[] {
  return Array.from({ length: n }, (_, k) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (n - 1 - k), 1)
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
  })
}

export const addDays = (iso: string, days: number) => {
  const d = toDateOnly(iso); d.setUTCDate(d.getUTCDate() + days); return fromDateOnly(d)
}
