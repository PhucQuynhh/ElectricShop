import { useState } from 'react'
import { api, errorMessage } from '../../api/client'
import { query, useFetch } from '../../api/useFetch'
import { Badge, dangerButton, Field, inputClass, Modal, Notice, Pagination, primaryButton, secondaryButton, Table } from '../../components/ui'
import { formatVnd, type Order, type PageResponse } from '../../types'
import { formatDateTime, INVOICE_STATUS, ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS } from '../../utils/labels'

const NEXT: Partial<Record<Order['orderStatus'], { status: Order['orderStatus']; label: string }>> = {
  PENDING: { status: 'CONFIRMED', label: 'Xác nhận đơn' },
  CONFIRMED: { status: 'SHIPPING', label: 'Giao hàng' },
  SHIPPING: { status: 'COMPLETED', label: 'Hoàn tất đơn' },
}

export default function AdminOrdersPage() {
  const [status, setStatus] = useState('')
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(0)
  const { data, error: loadError, reload } = useFetch<PageResponse<Order>>(`/admin/orders?${query({ status, keyword, page })}`)
  const [order, setOrder] = useState<Order | null>(null)
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  const run = async (action: () => Promise<{ data: Order }>) => {
    setError('')
    try {
      setOrder((await action()).data)
      setReason('')
      reload()
    } catch (err) {
      setError(errorMessage(err))
    }
  }
  const patch = (params: object) => run(() => api.patch<Order>(`/admin/orders/${order?.id}/status`, null, { params }))
  const next = order && NEXT[order.orderStatus]

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Quản lý đơn hàng</h1>
      <div className="flex flex-wrap gap-3">
        <input className={`${inputClass} max-w-xs`} placeholder="Mã đơn, tên, SĐT" aria-label="Tìm đơn hàng" value={keyword} onChange={(e) => { setKeyword(e.target.value); setPage(0) }} />
        <select className={`${inputClass} max-w-48`} aria-label="Trạng thái" value={status} onChange={(e) => { setStatus(e.target.value); setPage(0) }}>
          <option value="">Tất cả trạng thái</option>
          {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <Notice kind="error">{loadError}</Notice>
      <Table head={['Mã đơn', 'Khách hàng', 'Ngày đặt', 'Tổng tiền', 'Trạng thái', 'Thanh toán', '']} empty={data?.content.length === 0}>
        {data?.content.map((o) => (
          <tr key={o.id}>
            <td className="whitespace-nowrap font-mono text-xs">{o.orderCode}</td>
            <td>{o.customerName}<div className="text-xs text-slate-500">{o.customerPhone}</div></td>
            <td className="whitespace-nowrap">{formatDateTime(o.createdAt)}</td>
            <td className="whitespace-nowrap font-semibold">{formatVnd(o.totalAmount)}</td>
            <td><Badge status={o.orderStatus} labels={ORDER_STATUS} /></td>
            <td><Badge status={o.paymentStatus} labels={PAYMENT_STATUS} /></td>
            <td><button className={`${secondaryButton} whitespace-nowrap`} onClick={() => { setError(''); setReason(''); setOrder(o) }}>Chi tiết</button></td>
          </tr>
        ))}
      </Table>
      <Pagination page={page} totalPages={data?.totalPages ?? 0} onChange={setPage} />

      {order && (
        <Modal wide title={`Đơn hàng ${order.orderCode}`} onClose={() => setOrder(null)}>
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap gap-2"><Badge status={order.orderStatus} labels={ORDER_STATUS} /><Badge status={order.paymentStatus} labels={PAYMENT_STATUS} /></div>
            <div className="grid gap-1 sm:grid-cols-2">
              <div>Khách hàng: <b>{order.customerName}</b> — {order.customerPhone}</div>
              <div>Thanh toán: {PAYMENT_METHOD[order.paymentMethod]}</div>
              <div>Địa chỉ: {order.shippingAddress}</div>
              {order.invoice && <div>Hóa đơn: {order.invoice.invoiceNumber} ({INVOICE_STATUS[order.invoice.status]})</div>}
              {order.note && <div>Ghi chú: {order.note}</div>}
              {order.cancelReason && <div className="text-red-600">Lý do hủy: {order.cancelReason}</div>}
            </div>
            <Table head={['SKU', 'Sản phẩm', 'SL', 'Đơn giá', 'Thành tiền']}>
              {order.items.map((i) => (
                <tr key={i.id}><td className="font-mono text-xs">{i.sku}</td><td>{i.productName}</td><td>{i.quantity} {i.unit}</td><td>{formatVnd(i.unitPrice)}</td><td>{formatVnd(i.lineAmount)}</td></tr>
              ))}
            </Table>
            <div className="text-right">
              Tiền hàng {formatVnd(order.subtotalAmount)} + VAT ({order.vatRate}%) {formatVnd(order.vatAmount)} = <b className="text-accent">{formatVnd(order.totalAmount)}</b>
            </div>
            <Notice kind="error">{error}</Notice>
            {order.orderStatus !== 'CANCELLED' && (
              <div className="flex flex-wrap gap-2">
                {next && <button className={primaryButton} onClick={() => patch({ orderStatus: next.status })}>{next.label}</button>}
                {order.paymentStatus === 'PENDING' && <button className={secondaryButton} onClick={() => patch({ paymentStatus: 'PAID' })}>Đánh dấu đã thanh toán</button>}
              </div>
            )}
            {next && (
              <form className="flex items-end gap-2 border-t border-slate-200 pt-4" onSubmit={(e) => { e.preventDefault(); run(() => api.post<Order>(`/admin/orders/${order.id}/cancel`, { reason })) }}>
                <div className="flex-1"><Field label="Lý do hủy đơn" required maxLength={300} value={reason} onChange={setReason} /></div>
                <button className={dangerButton}>Hủy đơn & hoàn kho</button>
              </form>
            )}
          </div>
        </Modal>
      )}
    </div>
  )
}
