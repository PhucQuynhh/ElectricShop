import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Trash2 } from 'lucide-react'
import { api, errorMessage } from '../api/client'
import { useFetch } from '../api/useFetch'
import { Field, inputClass, Label, Notice, primaryButton } from '../components/ui'
import { BANK, vietQrUrl } from '../config'
import { useAuth } from '../contexts/AuthContext'
import { useCart } from '../contexts/CartContext'
import { formatVnd, type Address, type CreateOrderPayload, type Order } from '../types'

export default function CartPage() {
  const { lines, updateQuantity, remove, clear, subtotal } = useCart()
  const { user } = useAuth()
  const { data: addresses } = useFetch<Address[]>(user ? '/user/addresses' : null)
  const [choice, setChoice] = useState<number | 'new' | null>(null)
  const [contact, setContact] = useState({ name: user?.fullName ?? '', phone: user?.phone ?? '', address: '', label: '' })
  const [saveAddress, setSaveAddress] = useState(false)
  const [vat, setVat] = useState(false)
  const [vatRate, setVatRate] = useState(8)
  const [company, setCompany] = useState({ companyName: '', taxCode: '', companyAddress: '', buyerEmail: '' })
  const [paymentMethod, setPaymentMethod] = useState<Order['paymentMethod']>('COD')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [placed, setPlaced] = useState<Order | null>(null)

  if (placed) return <OrderPlaced order={placed} loggedIn={!!user} />
  if (lines.length === 0) {
    return (
      <div className="py-24 text-center">
        <p className="mb-4 text-slate-500">Giỏ hàng đang trống</p>
        <Link to="/products" className={primaryButton}>Tiếp tục mua sắm</Link>
      </div>
    )
  }

  const saved = addresses ?? []
  const selected = choice ?? saved.find((a) => a.isDefault)?.id ?? 'new'
  const vatAmount = vat ? Math.round((subtotal * vatRate) / 100) : 0

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    const payload: CreateOrderPayload = {
      ...(selected === 'new'
        ? { customerName: contact.name, customerPhone: contact.phone, shippingAddress: contact.address, saveAddress: !!user && saveAddress, addressLabel: contact.label }
        : { addressId: selected }),
      vatRate: vat ? vatRate : 0,
      requireVatInvoice: vat,
      ...(vat ? company : {}),
      paymentMethod,
      note,
      items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity })),
    }
    try {
      const { data } = await api.post<Order>('/orders', payload)
      setPlaced(data)
      clear()
      window.scrollTo(0, 0)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  const card = 'rounded-lg border border-slate-200 bg-white p-5'
  return (
    <form onSubmit={submit} className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-5">
        <h1 className="text-xl font-bold">Giỏ hàng & Thanh toán</h1>
        <section className={`${card} divide-y divide-slate-100`}>
          {lines.map((l) => (
            <div key={l.productId} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
              <div className="min-w-48 flex-1">
                <div className="text-sm font-medium">{l.name}</div>
                <div className="text-xs text-slate-500"><span className="font-mono">{l.sku}</span> · {formatVnd(l.price)}/{l.unit}</div>
              </div>
              <input
                type="number" min={1} max={l.stockQuantity} value={l.quantity} aria-label={`Số lượng ${l.name}`}
                onChange={(e) => updateQuantity(l.productId, Math.floor(Number(e.target.value)) || 1)}
                className={`${inputClass} !w-20`}
              />
              <div className="w-28 text-right text-sm font-semibold">{formatVnd(l.price * l.quantity)}</div>
              <button type="button" aria-label={`Xóa ${l.name}`} onClick={() => remove(l.productId)} className="rounded p-2 text-red-600 hover:bg-red-50">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </section>

        <section className={card}>
          <h2 className="mb-3 font-semibold">Địa chỉ giao hàng / Công trình</h2>
          {!user && <p className="mb-3 text-sm text-slate-500"><Link to="/login" state={{ from: '/cart' }} className="text-brand-light underline">Đăng nhập</Link> để chọn nhanh từ sổ địa chỉ và theo dõi đơn.</p>}
          {saved.length > 0 && (
            <div className="mb-4 space-y-2">
              {saved.map((a) => (
                <label key={a.id} className={`flex cursor-pointer gap-3 rounded-md border p-3 text-sm ${selected === a.id ? 'border-brand-light bg-blue-50' : 'border-slate-200'}`}>
                  <input type="radio" name="address" checked={selected === a.id} onChange={() => setChoice(a.id)} />
                  <span><b>{a.label}</b> — {a.receiverName}, {a.receiverPhone}<br /><span className="text-slate-600">{a.fullAddress}</span></span>
                </label>
              ))}
              <label className={`flex cursor-pointer gap-3 rounded-md border p-3 text-sm ${selected === 'new' ? 'border-brand-light bg-blue-50' : 'border-slate-200'}`}>
                <input type="radio" name="address" checked={selected === 'new'} onChange={() => setChoice('new')} /> Nhập địa chỉ mới
              </label>
            </div>
          )}
          {selected === 'new' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Người nhận" required value={contact.name} onChange={(name) => setContact({ ...contact, name })} />
              <Field label="Số điện thoại" required type="tel" pattern="0[0-9]{9,10}" title="Bắt đầu bằng 0, gồm 10–11 số" value={contact.phone} onChange={(phone) => setContact({ ...contact, phone })} />
              <div className="sm:col-span-2"><Field label="Địa chỉ" required value={contact.address} onChange={(address) => setContact({ ...contact, address })} /></div>
              {user && (
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} /> Lưu vào sổ địa chỉ
                </label>
              )}
              {user && saveAddress && <Field label="Tên gợi nhớ" placeholder="VD: Công trình Cầu Giấy" value={contact.label} onChange={(label) => setContact({ ...contact, label })} />}
            </div>
          )}
          <div className="mt-3"><Field label="Ghi chú đơn hàng" maxLength={300} value={note} onChange={setNote} /></div>
        </section>

        <section className={card}>
          <label className="flex items-center gap-2 font-semibold">
            <input type="checkbox" checked={vat} onChange={(e) => setVat(e.target.checked)} /> Xuất hóa đơn công ty (VAT)
          </label>
          {vat && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Tên công ty" required value={company.companyName} onChange={(companyName) => setCompany({ ...company, companyName })} />
              <Field label="Mã số thuế" required pattern="[0-9]{10}(-[0-9]{3})?|[0-9]{12}" title="10 số, 10 số-3 số, hoặc 12 số" value={company.taxCode} onChange={(taxCode) => setCompany({ ...company, taxCode })} />
              <Field label="Địa chỉ công ty" required value={company.companyAddress} onChange={(companyAddress) => setCompany({ ...company, companyAddress })} />
              <Field label="Email nhận hóa đơn" required type="email" value={company.buyerEmail} onChange={(buyerEmail) => setCompany({ ...company, buyerEmail })} />
              <Label text="Thuế suất VAT">
                <select className={inputClass} value={vatRate} onChange={(e) => setVatRate(Number(e.target.value))}>
                  <option value={8}>8%</option>
                  <option value={10}>10%</option>
                </select>
              </Label>
            </div>
          )}
        </section>

        <section className={card}>
          <h2 className="mb-3 font-semibold">Phương thức thanh toán</h2>
          <div className="space-y-2 text-sm">
            <label className="flex items-center gap-2"><input type="radio" name="pay" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} /> Thanh toán khi nhận hàng (COD)</label>
            <label className="flex items-center gap-2"><input type="radio" name="pay" checked={paymentMethod === 'BANK_TRANSFER_QR'} onChange={() => setPaymentMethod('BANK_TRANSFER_QR')} /> Chuyển khoản VietQR</label>
          </div>
        </section>
      </div>

      <aside className={`${card} h-fit space-y-3 text-sm lg:sticky lg:top-36`}>
        <h2 className="font-semibold">Tóm tắt đơn hàng</h2>
        <div className="flex justify-between"><span>Tiền hàng</span><span>{formatVnd(subtotal)}</span></div>
        {vat && <div className="flex justify-between"><span>Thuế VAT ({vatRate}%)</span><span>{formatVnd(vatAmount)}</span></div>}
        <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold"><span>Tổng thanh toán</span><span className="text-accent">{formatVnd(subtotal + vatAmount)}</span></div>
        <Notice kind="error">{error}</Notice>
        <button className={`${primaryButton} w-full !py-3`} disabled={submitting}>{submitting ? 'Đang xử lý...' : 'Đặt hàng'}</button>
      </aside>
    </form>
  )
}

function OrderPlaced({ order, loggedIn }: { order: Order; loggedIn: boolean }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-12 text-center">
      <CheckCircle2 className="mx-auto h-14 w-14 text-green-600" />
      <h1 className="mt-3 text-2xl font-bold">Đặt hàng thành công</h1>
      <p className="mt-2">Mã đơn hàng: <b className="font-mono">{order.orderCode}</b></p>
      <p>Tổng thanh toán: <b className="text-accent">{formatVnd(order.totalAmount)}</b></p>
      {order.paymentMethod === 'BANK_TRANSFER_QR' && (
        <div className="mt-6 rounded-lg border border-slate-200 bg-white p-5">
          {BANK.accountNumber ? (
            <>
              <img src={vietQrUrl(order.totalAmount, order.orderCode)} alt={`Mã VietQR cho đơn ${order.orderCode}`} className="mx-auto w-72" />
              <p className="mt-2 text-sm text-slate-600">Quét mã để chuyển khoản, nội dung: <b>{order.orderCode}</b></p>
            </>
          ) : (
            <Notice kind="info">Cửa hàng chưa cấu hình tài khoản nhận tiền. Nhân viên sẽ liên hệ để hướng dẫn thanh toán.</Notice>
          )}
        </div>
      )}
      <div className="mt-6 flex justify-center gap-3">
        {loggedIn && <Link to="/account?tab=orders" className={primaryButton}>Xem đơn hàng</Link>}
        <Link to="/products" className="px-4 py-2 text-sm text-brand-light underline">Tiếp tục mua sắm</Link>
      </div>
    </div>
  )
}
