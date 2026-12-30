import { format } from 'date-fns'
import { formatRupiah } from '@/lib/utils'
import { bookingCode, vehicleLabel } from './format'
import type { Invoice } from './types'

/** Buat PDF invoice (jsPDF dimuat on-demand agar bundle awal kecil). mode "print" membuka dialog cetak. */
export async function exportInvoicePdf(inv: Invoice, mode: 'download' | 'print' = 'download') {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])
  const doc = new jsPDF()
  const b = inv.booking

  doc.setFillColor(23, 37, 84); doc.rect(0, 0, 210, 28, 'F')
  doc.setTextColor(255); doc.setFontSize(18); doc.text('AutoCare', 14, 17)
  doc.setFontSize(10); doc.text('INVOICE', 196, 17, { align: 'right' })

  doc.setTextColor(30, 41, 59); doc.setFontSize(10)
  const info: [string, string][] = [
    ['No. Invoice', inv.invoiceNumber],
    ['Tanggal', format(new Date(inv.issuedAt), 'dd/MM/yyyy')],
    ['Booking', b ? bookingCode(b) : '—'],
    ['Pelanggan', b?.customer?.name ?? '—'],
    ['Kendaraan', vehicleLabel(b?.vehicle)],
    ['Status bayar', inv.paymentStatus + (inv.paymentMethod ? ` (${inv.paymentMethod})` : '')],
  ]
  info.forEach(([k, v], i) => { doc.text(k, 14, 40 + i * 6); doc.text(`: ${v}`, 46, 40 + i * 6) })

  autoTable(doc, {
    startY: 80,
    head: [['Rincian', 'Qty', 'Harga', 'Subtotal']],
    body: (b?.lines ?? []).map((l) => [l.name, String(l.qty), formatRupiah(l.price), formatRupiah(l.subtotal)]),
    headStyles: { fillColor: [37, 99, 235] },
    columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' } },
    foot: [['', '', 'TOTAL', formatRupiah(inv.totalAmount)]],
    footStyles: { fillColor: [248, 250, 252], textColor: [30, 41, 59], fontStyle: 'bold', halign: 'right' },
  })

  if (mode === 'print') {
    doc.autoPrint()
    window.open(doc.output('bloburl'), '_blank')
  } else doc.save(`${inv.invoiceNumber}.pdf`)
}
