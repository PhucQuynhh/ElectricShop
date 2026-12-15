import { createPortal } from 'react-dom'
import { Printer, X, Zap } from 'lucide-react'
import { COMPANY } from '../config'
import { formatVnd, type InvoiceDetail } from '../types'
import { formatDate } from '../utils/labels'
import { numToVietnameseWords } from '../utils/vietnameseNumber'
import { primaryButton, secondaryButton } from './ui'

const cell = 'border border-slate-400 px-2 py-1.5'

export default function InvoicePreviewModal({ invoice, onClose }: { invoice: InvoiceDetail; onClose: () => void }) {
  const print = () => {
    const title = document.title
    document.title = invoice.invoiceNumber
    window.print()
    document.title = title
  }

  // Rendered next to #root so the print stylesheet can hide the rest of the app.
  return createPortal(
    <div className="print-root fixed inset-0 z-50 overflow-auto bg-black/60 p-4">
      <div className="no-print mx-auto mb-3 flex max-w-[210mm] justify-end gap-2">
        <button className={primaryButton} onClick={print}><Printer className="h-4 w-4" /> In / Lưu PDF</button>
        <button className={secondaryButton} onClick={onClose}><X className="h-4 w-4" /> Đóng</button>
      </div>
      <div className="invoice-sheet relative mx-auto min-h-[297mm] w-[210mm] bg-white p-[15mm] text-[13px] text-black shadow-xl">
        {invoice.status !== 'ISSUED' && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="-rotate-30 text-8xl font-bold text-red-500/15">{invoice.status === 'DRAFT' ? 'BẢN NHÁP' : 'ĐÃ HỦY'}</span>
          </div>
        )}
        <header className="flex items-start justify-between border-b-2 border-brand pb-4">
          <div>
            <div className="flex items-center gap-2 text-2xl font-bold text-brand"><Zap className="h-7 w-7" /> ElectroPro</div>
            <div className="mt-2 font-bold">{COMPANY.name}</div>
            <div>MST: {COMPANY.taxCode}</div>
            <div>Địa chỉ: {COMPANY.address}</div>
            <div>ĐT: {COMPANY.phone} — {COMPANY.email}</div>
          </div>
          <div className="text-right">
            <div>Số: <b className="text-red-600">{invoice.invoiceNumber}</b></div>
            <div>Ngày: {formatDate(invoice.issuedAt ?? invoice.createdAt)}</div>
            <div>Đơn hàng: {invoice.orderCode}</div>
          </div>
        </header>
        <h1 className="my-5 text-center text-xl font-bold">
          {invoice.invoiceType === 'VAT_COMPANY' ? 'HÓA ĐƠN GIÁ TRỊ GIA TĂNG' : 'HÓA ĐƠN BÁN HÀNG'}
        </h1>
        <section className="space-y-1">
          <div>Họ tên người mua: <b>{invoice.buyerName}</b></div>
          {invoice.companyName && <div>Tên đơn vị: <b>{invoice.companyName}</b></div>}
          {invoice.taxCode && <div>Mã số thuế: <b>{invoice.taxCode}</b></div>}
          {invoice.companyAddress && <div>Địa chỉ: {invoice.companyAddress}</div>}
          {invoice.buyerEmail && <div>Email: {invoice.buyerEmail}</div>}
        </section>
        <table className="mt-4 w-full border-collapse">
          <thead>
            <tr className="bg-slate-100">
              {['STT', 'Tên hàng hóa', 'ĐVT', 'SL', 'Đơn giá', 'Thành tiền'].map((h) => <th key={h} className={cell}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {invoice.lines.map((l, i) => (
              <tr key={i}>
                <td className={`${cell} text-center`}>{i + 1}</td>
                <td className={cell}>{l.productName} <span className="text-xs text-slate-600">({l.sku})</span></td>
                <td className={`${cell} text-center`}>{l.unit}</td>
                <td className={`${cell} text-right`}>{l.quantity}</td>
                <td className={`${cell} text-right`}>{formatVnd(l.unitPrice)}</td>
                <td className={`${cell} text-right`}>{formatVnd(l.lineAmount)}</td>
              </tr>
            ))}
            <tr><td colSpan={5} className={`${cell} text-right`}>Cộng tiền hàng</td><td className={`${cell} text-right`}>{formatVnd(invoice.subtotalAmount)}</td></tr>
            <tr><td colSpan={5} className={`${cell} text-right`}>Tiền thuế GTGT ({invoice.vatRate}%)</td><td className={`${cell} text-right`}>{formatVnd(invoice.vatAmount)}</td></tr>
            <tr className="font-bold"><td colSpan={5} className={`${cell} text-right`}>Tổng cộng thanh toán</td><td className={`${cell} text-right`}>{formatVnd(invoice.totalAmount)}</td></tr>
          </tbody>
        </table>
        <p className="mt-3">Số tiền viết bằng chữ: <b><i>{numToVietnameseWords(invoice.totalAmount)}.</i></b></p>
        <div className="mt-10 grid grid-cols-2 text-center">
          <div><b>Người mua hàng</b><div className="text-xs italic">(Ký, ghi rõ họ tên)</div></div>
          <div><b>Người bán hàng</b><div className="text-xs italic">(Ký, đóng dấu, ghi rõ họ tên)</div></div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
