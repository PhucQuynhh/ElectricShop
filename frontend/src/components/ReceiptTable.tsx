import { formatVnd, type Receipt } from '../types'
import { formatDateTime } from '../utils/labels'
import { Table } from './ui'

export default function ReceiptTable({ receipts }: { receipts: Receipt[] }) {
  return (
    <Table head={['Mã phiếu', 'Ngày lập', 'Lý do', 'Chi tiết', 'Tổng tiền']} empty={receipts.length === 0}>
      {receipts.map((r) => (
        <tr key={r.id} className="align-top">
          <td className="whitespace-nowrap font-mono text-xs">{r.receiptCode}</td>
          <td className="whitespace-nowrap">{formatDateTime(r.createdAt)}<div className="text-xs text-slate-500">{r.createdByName}</div></td>
          <td>{r.reason}<div className="text-xs text-slate-500">{[r.supplierName, r.note].filter(Boolean).join(' · ')}</div></td>
          <td className="min-w-56">
            {r.items.map((i, index) => <div key={index}>{i.productName} × <b>{i.quantity}</b> <span className="text-xs text-slate-500">@ {formatVnd(i.unitPrice)}</span></div>)}
          </td>
          <td className="whitespace-nowrap font-semibold">{formatVnd(r.totalAmount)}</td>
        </tr>
      ))}
    </Table>
  )
}
