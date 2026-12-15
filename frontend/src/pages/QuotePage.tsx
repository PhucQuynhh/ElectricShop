import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Download } from 'lucide-react'
import { api, errorMessage } from '../api/client'
import { Field, inputClass, Label, Notice, primaryButton, secondaryButton } from '../components/ui'

export default function QuotePage() {
  const sku = useSearchParams()[0].get('sku')
  const [form, setForm] = useState({
    customerName: '', companyName: '', phone: '', email: '', projectType: 'Nhà dân dụng',
    note: sku ? `Cần báo giá sỉ cho mã ${sku}, số lượng: ` : '',
  })
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      await api.post('/quotes', { ...form, email: form.email || null })
      setSent(true)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Yêu cầu báo giá sỉ</h1>
          <p className="text-sm text-slate-500">Dành cho nhà thầu, thợ điện và đơn vị thi công.</p>
        </div>
        <a href="/api/quotes/price-list" download className={secondaryButton}><Download className="h-4 w-4" /> Tải bảng giá (CSV)</a>
      </div>
      {sent ? (
        <Notice kind="success">Đã gửi yêu cầu báo giá. Chúng tôi sẽ liên hệ với bạn sớm nhất.</Notice>
      ) : (
        <form onSubmit={submit} className="grid gap-4 rounded-lg border border-slate-200 bg-white p-6 sm:grid-cols-2">
          <Field label="Họ và tên" required value={form.customerName} onChange={set('customerName')} />
          <Field label="Công ty" value={form.companyName} onChange={set('companyName')} />
          <Field label="Số điện thoại" required type="tel" pattern="0[0-9]{9,10}" title="Bắt đầu bằng 0, gồm 10–11 số" value={form.phone} onChange={set('phone')} />
          <Field label="Email" type="email" value={form.email} onChange={set('email')} />
          <Label text="Loại công trình">
            <select className={inputClass} value={form.projectType} onChange={(e) => set('projectType')(e.target.value)}>
              {['Nhà dân dụng', 'Chung cư', 'Văn phòng', 'Nhà xưởng', 'Khác'].map((t) => <option key={t}>{t}</option>)}
            </select>
          </Label>
          <div className="sm:col-span-2">
            <Label text="Danh sách vật tư / Ghi chú" required>
              <textarea required rows={5} maxLength={3000} className={inputClass} value={form.note} onChange={(e) => set('note')(e.target.value)} />
            </Label>
          </div>
          <div className="space-y-3 sm:col-span-2">
            <Notice kind="error">{error}</Notice>
            <button className={primaryButton}>Gửi yêu cầu</button>
          </div>
        </form>
      )}
    </div>
  )
}
