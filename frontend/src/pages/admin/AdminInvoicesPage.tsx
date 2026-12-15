import { useState } from 'react'
import { api, errorMessage } from '../../api/client'
import { query, useFetch } from '../../api/useFetch'
import InvoicePreviewModal from '../../components/InvoicePreviewModal'
import { Badge, dangerButton, Field, inputClass, Label, Modal, Notice, primaryButton, secondaryButton, Table } from '../../components/ui'
import { formatVnd, type InvoiceDetail } from '../../types'
import { formatDateTime, INVOICE_STATUS, INVOICE_TYPE } from '../../utils/labels'

interface Form { id: number; number: string; buyerName: string; companyName: string; taxCode: string; companyAddress: string; buyerEmail: string; vatRate: number }

export default function AdminInvoicesPage() {
  const [filter, setFilter] = useState({ keyword: '', status: '', type: '', fromDate: '', toDate: '' })
  const { data, error: loadError, reload } = useFetch<InvoiceDetail[]>(`/admin/invoices?${query(filter)}`)
  const [preview, setPreview] = useState<InvoiceDetail | null>(null)
  const [form, setForm] = useState<Form | null>(null)
  const [error, setError] = useState('')

  const run = async (action: () => Promise<unknown>) => {
    setError('')
    try {
      await action()
      setForm(null)
      reload()
    } catch (err) {
      setError(errorMessage(err))
    }
  }
  const edit = (i: InvoiceDetail) => {
    setError('')
    setForm({
      id: i.id, number: i.invoiceNumber, buyerName: i.buyerName, companyName: i.companyName ?? '', taxCode: i.taxCode ?? '',
      companyAddress: i.companyAddress ?? '', buyerEmail: i.buyerEmail ?? '', vatRate: i.vatRate,
    })
  }
  const save = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form) return
    const { id, buyerName, companyName, taxCode, companyAddress, buyerEmail, vatRate } = form
    run(() => api.put(`/admin/invoices/${id}`, { buyerName, companyName, taxCode, companyAddress, buyerEmail: buyerEmail || null, vatRate }))
  }
  const set = (change: Partial<typeof filter>) => setFilter((f) => ({ ...f, ...change }))

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Quản lý hóa đơn</h1>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Field label="Số hóa đơn / MST" value={filter.keyword} onChange={(keyword) => set({ keyword })} />
        <Label text="Trạng thái">
          <select className={inputClass} value={filter.status} onChange={(e) => set({ status: e.target.value })}>
            <option value="">Tất cả</option>{Object.entries(INVOICE_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Label>
        <Label text="Loại hóa đơn">
          <select className={inputClass} value={filter.type} onChange={(e) => set({ type: e.target.value })}>
            <option value="">Tất cả</option>{Object.entries(INVOICE_TYPE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Label>
        <Field label="Từ ngày" type="date" value={filter.fromDate} onChange={(fromDate) => set({ fromDate })} />
        <Field label="Đến ngày" type="date" value={filter.toDate} onChange={(toDate) => set({ toDate })} />
      </div>
      <Notice kind="error">{loadError || (!form && error)}</Notice>
      <Table head={['Số hóa đơn', 'Loại', 'Người mua', 'MST', 'Tổng tiền', 'Trạng thái', '']} empty={data?.length === 0}>
        {data?.map((i) => (
          <tr key={i.id}>
            <td className="whitespace-nowrap font-mono text-xs">{i.invoiceNumber}<div className="text-slate-500">{i.orderCode}</div></td>
            <td className="whitespace-nowrap">{INVOICE_TYPE[i.invoiceType]}</td>
            <td className="min-w-40">{i.companyName || i.buyerName}</td>
            <td className="whitespace-nowrap">{i.taxCode || '—'}</td>
            <td className="whitespace-nowrap">{formatVnd(i.totalAmount)}<div className="text-xs text-slate-500">VAT {i.vatRate}%</div></td>
            <td className="whitespace-nowrap"><Badge status={i.status} labels={INVOICE_STATUS} />{i.issuedAt && <div className="mt-1 text-xs text-slate-500">{formatDateTime(i.issuedAt)}</div>}</td>
            <td>
              <div className="flex justify-end gap-2 whitespace-nowrap">
                <button className={secondaryButton} onClick={() => setPreview(i)}>Xem / In</button>
                {i.status === 'DRAFT' && <button className={secondaryButton} onClick={() => edit(i)}>Sửa</button>}
                {i.status === 'DRAFT' && <button className={primaryButton} onClick={() => window.confirm(`Phát hành ${i.invoiceNumber}? Sau khi phát hành sẽ không sửa được.`) && run(() => api.patch(`/admin/invoices/${i.id}/issue`))}>Phát hành</button>}
                {i.status !== 'CANCELLED' && <button className={dangerButton} onClick={() => window.confirm(`Hủy hóa đơn ${i.invoiceNumber}?`) && run(() => api.patch(`/admin/invoices/${i.id}/cancel`))}>Hủy</button>}
              </div>
            </td>
          </tr>
        ))}
      </Table>
      {form && (
        <Modal title={`Sửa hóa đơn ${form.number}`} onClose={() => setForm(null)}>
          <form onSubmit={save} className="space-y-3">
            <Field label="Người mua" required value={form.buyerName} onChange={(buyerName) => setForm({ ...form, buyerName })} />
            <Field label="Mã số thuế (để trống nếu bán lẻ)" pattern="[0-9]{10}(-[0-9]{3})?|[0-9]{12}" title="10 số, 10 số-3 số, hoặc 12 số" value={form.taxCode} onChange={(taxCode) => setForm({ ...form, taxCode })} />
            <Field label="Tên công ty" required={!!form.taxCode} value={form.companyName} onChange={(companyName) => setForm({ ...form, companyName })} />
            <Field label="Địa chỉ công ty" required={!!form.taxCode} value={form.companyAddress} onChange={(companyAddress) => setForm({ ...form, companyAddress })} />
            <Field label="Email nhận hóa đơn" type="email" value={form.buyerEmail} onChange={(buyerEmail) => setForm({ ...form, buyerEmail })} />
            <Label text="Thuế suất VAT">
              <select className={inputClass} value={form.vatRate} onChange={(e) => setForm({ ...form, vatRate: Number(e.target.value) })}>
                {[0, 8, 10].map((r) => <option key={r} value={r}>{r}%</option>)}
              </select>
            </Label>
            <Notice kind="error">{error}</Notice>
            <button className={primaryButton}>Lưu</button>
          </form>
        </Modal>
      )}
      {preview && <InvoicePreviewModal invoice={preview} onClose={() => setPreview(null)} />}
    </div>
  )
}
