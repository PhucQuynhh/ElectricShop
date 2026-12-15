import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api, errorMessage } from '../api/client'
import { useFetch } from '../api/useFetch'
import InvoicePreviewModal from '../components/InvoicePreviewModal'
import { Badge, dangerButton, Field, Modal, Notice, Pagination, primaryButton, secondaryButton } from '../components/ui'
import { useAuth } from '../contexts/AuthContext'
import { formatVnd, type Address, type InvoiceDetail, type Order, type PageResponse } from '../types'
import { formatDateTime, ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS } from '../utils/labels'

const TABS = { profile: 'Thông tin cá nhân', password: 'Đổi mật khẩu', addresses: 'Sổ địa chỉ / Công trình', orders: 'Lịch sử đơn hàng' }
type Tab = keyof typeof TABS
type Message = { kind: 'error' | 'success'; text: string } | null

export default function AccountPage() {
  const [params, setParams] = useSearchParams()
  const requested = params.get('tab') ?? ''
  const tab: Tab = requested in TABS ? (requested as Tab) : 'profile'
  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="mb-4 text-xl font-bold">Tài khoản của tôi</h1>
      <div className="mb-5 flex gap-1 overflow-x-auto border-b border-slate-200">
        {(Object.keys(TABS) as Tab[]).map((t) => (
          <button key={t} onClick={() => setParams({ tab: t })} className={`whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium ${tab === t ? 'border-brand text-brand' : 'border-transparent text-slate-500 hover:text-ink'}`}>
            {TABS[t]}
          </button>
        ))}
      </div>
      {tab === 'profile' && <ProfileTab />}
      {tab === 'password' && <PasswordTab />}
      {tab === 'addresses' && <AddressesTab />}
      {tab === 'orders' && <OrdersTab />}
    </div>
  )
}

const panel = 'max-w-md space-y-4 rounded-lg border border-slate-200 bg-white p-5'

function ProfileTab() {
  const { user, updateProfile } = useAuth()
  const [form, setForm] = useState({ fullName: user?.fullName ?? '', email: user?.email ?? '', phone: user?.phone ?? '' })
  const [message, setMessage] = useState<Message>(null)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await updateProfile({ fullName: form.fullName, email: form.email || null, phone: form.phone || null })
      setMessage({ kind: 'success', text: 'Đã cập nhật thông tin' })
    } catch (err) {
      setMessage({ kind: 'error', text: errorMessage(err) })
    }
  }
  return (
    <form onSubmit={submit} className={panel}>
      <Field label="Họ và tên" required value={form.fullName} onChange={(fullName) => setForm({ ...form, fullName })} />
      <Field label="Email" type="email" value={form.email} onChange={(email) => setForm({ ...form, email })} />
      <Field label="Số điện thoại" type="tel" pattern="0[0-9]{9,10}" value={form.phone} onChange={(phone) => setForm({ ...form, phone })} />
      {message && <Notice kind={message.kind}>{message.text}</Notice>}
      <button className={primaryButton}>Lưu thay đổi</button>
    </form>
  )
}

function PasswordTab() {
  const empty = { oldPassword: '', newPassword: '', confirm: '' }
  const [form, setForm] = useState(empty)
  const [message, setMessage] = useState<Message>(null)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.newPassword !== form.confirm) return setMessage({ kind: 'error', text: 'Mật khẩu nhập lại không khớp' })
    try {
      await api.post('/auth/change-password', { oldPassword: form.oldPassword, newPassword: form.newPassword })
      setForm(empty)
      setMessage({ kind: 'success', text: 'Đổi mật khẩu thành công' })
    } catch (err) {
      setMessage({ kind: 'error', text: errorMessage(err) })
    }
  }
  return (
    <form onSubmit={submit} className={panel}>
      <Field label="Mật khẩu cũ" required type="password" autoComplete="current-password" value={form.oldPassword} onChange={(oldPassword) => setForm({ ...form, oldPassword })} />
      <Field label="Mật khẩu mới" required type="password" minLength={6} autoComplete="new-password" value={form.newPassword} onChange={(newPassword) => setForm({ ...form, newPassword })} />
      <Field label="Nhập lại mật khẩu mới" required type="password" autoComplete="new-password" value={form.confirm} onChange={(confirm) => setForm({ ...form, confirm })} />
      {message && <Notice kind={message.kind}>{message.text}</Notice>}
      <button className={primaryButton}>Đổi mật khẩu</button>
    </form>
  )
}

type AddressForm = Omit<Address, 'id' | 'note'> & { id?: number; note: string }

function AddressesTab() {
  const { data, error: loadError, reload } = useFetch<Address[]>('/user/addresses')
  const [editing, setEditing] = useState<AddressForm | null>(null)
  const [error, setError] = useState('')

  const run = async (action: () => Promise<unknown>) => {
    setError('')
    try {
      await action()
      setEditing(null)
      reload()
    } catch (err) {
      setError(errorMessage(err))
    }
  }
  const save = (e: React.FormEvent) => {
    e.preventDefault()
    if (editing) run(() => (editing.id ? api.put(`/user/addresses/${editing.id}`, editing) : api.post('/user/addresses', editing)))
  }

  return (
    <div className="space-y-3">
      <button className={primaryButton} onClick={() => { setError(''); setEditing({ label: '', receiverName: '', receiverPhone: '', fullAddress: '', note: '', isDefault: false }) }}>Thêm địa chỉ</button>
      <Notice kind="error">{loadError || (!editing && error)}</Notice>
      {data?.length === 0 && <p className="text-sm text-slate-500">Chưa có địa chỉ nào.</p>}
      {data?.map((a) => (
        <div key={a.id} className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 text-sm">
          <div>
            <b>{a.label}</b> {a.isDefault && <span className="ml-2 rounded bg-blue-100 px-2 py-0.5 text-xs text-blue-800">Mặc định</span>}
            <div>{a.receiverName} — {a.receiverPhone}</div>
            <div className="text-slate-600">{a.fullAddress}</div>
            {a.note && <div className="text-xs text-slate-500">Ghi chú: {a.note}</div>}
          </div>
          <div className="flex flex-wrap gap-2">
            {!a.isDefault && <button className={secondaryButton} onClick={() => run(() => api.patch(`/user/addresses/${a.id}/default`))}>Đặt mặc định</button>}
            <button className={secondaryButton} onClick={() => { setError(''); setEditing({ ...a, note: a.note ?? '' }) }}>Sửa</button>
            <button className={dangerButton} onClick={() => window.confirm(`Xóa địa chỉ "${a.label}"?`) && run(() => api.delete(`/user/addresses/${a.id}`))}>Xóa</button>
          </div>
        </div>
      ))}
      {editing && (
        <Modal title={editing.id ? 'Sửa địa chỉ' : 'Thêm địa chỉ'} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="space-y-3">
            <Field label="Tên gợi nhớ" required maxLength={100} placeholder="VD: Công trình Cầu Giấy" value={editing.label} onChange={(label) => setEditing({ ...editing, label })} />
            <Field label="Người nhận" required value={editing.receiverName} onChange={(receiverName) => setEditing({ ...editing, receiverName })} />
            <Field label="Số điện thoại" required type="tel" pattern="0[0-9]{9,10}" title="Bắt đầu bằng 0, gồm 10–11 số" value={editing.receiverPhone} onChange={(receiverPhone) => setEditing({ ...editing, receiverPhone })} />
            <Field label="Địa chỉ" required maxLength={300} value={editing.fullAddress} onChange={(fullAddress) => setEditing({ ...editing, fullAddress })} />
            <Field label="Ghi chú" maxLength={300} placeholder="VD: Gọi trước 30 phút cho cai thầu" value={editing.note} onChange={(note) => setEditing({ ...editing, note })} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editing.isDefault} onChange={(e) => setEditing({ ...editing, isDefault: e.target.checked })} /> Đặt làm mặc định</label>
            <Notice kind="error">{error}</Notice>
            <button className={primaryButton}>Lưu</button>
          </form>
        </Modal>
      )}
    </div>
  )
}

function OrdersTab() {
  const [page, setPage] = useState(0)
  const { data, error: loadError, reload } = useFetch<PageResponse<Order>>(`/orders/my?page=${page}`)
  const [cancelling, setCancelling] = useState<Order | null>(null)
  const [reason, setReason] = useState('')
  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null)
  const [error, setError] = useState('')

  const cancel = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post(`/orders/${cancelling?.id}/cancel`, { reason })
      setCancelling(null)
      reload()
    } catch (err) {
      setError(errorMessage(err))
    }
  }
  const openInvoice = async (order: Order) => {
    setError('')
    try {
      setInvoice((await api.get<InvoiceDetail>(`/invoices/${order.id}`)).data)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <div className="space-y-4">
      <Notice kind="error">{loadError || (!cancelling && error)}</Notice>
      {data?.content.length === 0 && <p className="text-sm text-slate-500">Bạn chưa có đơn hàng nào.</p>}
      {data?.content.map((o) => (
        <div key={o.id} className="rounded-lg border border-slate-200 bg-white p-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div><b className="font-mono">{o.orderCode}</b> <span className="text-slate-500">· {formatDateTime(o.createdAt)}</span></div>
            <div className="flex gap-2"><Badge status={o.orderStatus} labels={ORDER_STATUS} />{o.orderStatus !== 'CANCELLED' && <Badge status={o.paymentStatus} labels={PAYMENT_STATUS} />}</div>
          </div>
          <ul className="space-y-1 py-3">
            {o.items.map((i) => <li key={i.id} className="flex justify-between gap-4"><span>{i.productName} × {i.quantity}</span><span>{formatVnd(i.lineAmount)}</span></li>)}
          </ul>
          <div className="text-slate-500">Giao tới: {o.customerName} — {o.shippingAddress} · {PAYMENT_METHOD[o.paymentMethod]}</div>
          {o.cancelReason && <div className="text-red-600">Lý do hủy: {o.cancelReason}</div>}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div>{o.vatAmount > 0 && <span className="mr-3 text-slate-500">VAT {o.vatRate}%: {formatVnd(o.vatAmount)}</span>}Tổng: <b className="text-accent">{formatVnd(o.totalAmount)}</b></div>
            <div className="flex gap-2">
              {o.invoice?.status === 'ISSUED' && <button className={secondaryButton} onClick={() => openInvoice(o)}>Xem / In hóa đơn PDF</button>}
              {o.orderStatus === 'PENDING' && <button className={dangerButton} onClick={() => { setError(''); setReason(''); setCancelling(o) }}>Hủy đơn hàng</button>}
            </div>
          </div>
        </div>
      ))}
      <Pagination page={page} totalPages={data?.totalPages ?? 0} onChange={setPage} />
      {cancelling && (
        <Modal title={`Hủy đơn ${cancelling.orderCode}`} onClose={() => setCancelling(null)}>
          <form onSubmit={cancel} className="space-y-4">
            <Field label="Lý do hủy" required maxLength={300} value={reason} onChange={setReason} />
            <Notice kind="error">{error}</Notice>
            <button className={dangerButton}>Xác nhận hủy đơn</button>
          </form>
        </Modal>
      )}
      {invoice && <InvoicePreviewModal invoice={invoice} onClose={() => setInvoice(null)} />}
    </div>
  )
}
