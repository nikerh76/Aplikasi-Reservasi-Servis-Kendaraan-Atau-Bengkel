/** Perhitungan tagihan. SELALU dihitung di server dari harga di database — tidak pernah dari klien. */
export interface PricedItem { price: number; qty: number }

export interface TotalsInput {
  packagePrice: number
  additional: PricedItem[]
  parts: PricedItem[]
  laborCost: number
}

export interface Totals {
  packageCost: number
  additionalCost: number
  partsCost: number
  laborCost: number
  total: number
}

const sum = (items: PricedItem[]) => items.reduce((s, i) => s + i.price * i.qty, 0)

/** Total = Paket + Layanan Tambahan + Suku Cadang + Biaya Tenaga Kerja */
export function computeTotals(i: TotalsInput): Totals {
  const packageCost = i.packagePrice
  const additionalCost = sum(i.additional)
  const partsCost = sum(i.parts)
  const laborCost = i.laborCost
  return { packageCost, additionalCost, partsCost, laborCost, total: packageCost + additionalCost + partsCost + laborCost }
}

/** Sesi penuh bila jumlah booking aktif >= kapasitas. */
export const isSessionFull = (booked: number, capacity: number) => booked >= capacity

export const LOW_STOCK_THRESHOLD = 5
export const isLowStock = (stock: number) => stock <= LOW_STOCK_THRESHOLD
