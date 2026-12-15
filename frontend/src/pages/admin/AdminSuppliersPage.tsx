import { useState } from 'react'
import { Plus } from 'lucide-react'
import { api, errorMessage } from '../../api/client'
import { useFetch } from '../../api/useFetch'
import ReceiptTable from '../../components/ReceiptTable'
import { dangerButton, Field, Modal, Notice, primaryButton, secondaryButton, Table } from '../../components/ui'
import type { Receipt, Supplier } from '../../types'

const EMPTY = { id: 0, code: '', name: '', contactPerson: '', phone: '', email: '', address: '', taxCode: '', note: '', active: true }
type Form = typeof EMPTY
const FIELDS: { key: Exclude<keyof Form, 'id' | 'active'>; label: string; max: number; required?: boolean }[] = [
  { key: 'code', label: 'Mã NCC', max: 30, required: true },
  { key: 'name', label: 'Tên nhà cung cấp', max: 200, required: true },
  { key: 'contactPerson', label: 'Người liên hệ', max: 150 },
  { key: 'phone', label: 'Điện thoại', max: 20 },
  { key: 'email', label: 'Email', max: 150 },
  { key: 'taxCode', label: 'Mã số thuế', max: 20 },
  { key: 'address', label: 'Địa chỉ', max: 300 },
  { key: 'note', label: 'Ghi chú', max: 300 },
]

export default function AdminSuppliersPage() {
  const { data, error: loadError, reload } = useFetch<Supplier[]>('/admin/suppliers')
  const [form, setForm] = useState<Form | null>(null)
  const [viewing, setViewing] = useState<Supplier | null>(null)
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
  const edit = (s: Supplier) => {
    setError('')
    setForm({
      id: s.id, code: s.code, name: s.name, contactPerson: s.contactPerson ?? '', phone: s.phone ?? '', email: s.email ?? '',
      address: s.address ?? '', taxCode: s.taxCode ?? '', note: s.note ?? '', active: s.active,
    })
  }
  const save = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form) return
    const { id, ...body } = form
    run(() => (id ? api.put(`/admin/suppliers/${id}`, body) : api.post('/admin/suppliers', body)))
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Nhà cung cấp</h1>
        <button className={primaryButton} onClick={() => { setError(''); setForm(EMPTY) }}><Plus className="h-4 w-4" /> Thêm NCC</button>
      </div>
      <Notice kind="error">{loadError || (!form && error)}</Notice>
      <Table head={['Mã', 'Tên', 'Liên hệ', 'MST', 'Trạng thái', '']} empty={data?.length === 0}>
        {data?.map((s) => (
          <tr key={s.id}>
            <td className="whitespace-nowrap font-mono text-xs">{s.code}</td>
            <td>{s.name}<div className="text-xs text-slate-500">{s.address}</div></td>
            <td>{s.contactPerson}<div className="text-xs text-slate-500">{s.phone}</div></td>
            <td>{s.taxCode}</td>
            <td className="whitespace-nowrap">{s.active ? 'Đang hợp tác' : 'Ngừng hợp tác'}</td>
            <td>
              <div className="flex justify-end gap-2 whitespace-nowrap">
                <button className={secondaryButton} onClick={() => setViewing(s)}>Phiếu nhập</button>
                <button className={secondaryButton} onClick={() => edit(s)}>Sửa</button>
                <button className={dangerButton} onClick={() => window.confirm(`Xóa nhà cung cấp "${s.name}"?`) && run(() => api.delete(`/admin/suppliers/${s.id}`))}>Xóa</button>
              </div>
            </td>
          </tr>
        ))}
      </Table>
      {form && (
        <Modal title={form.id ? 'Sửa nhà cung cấp' : 'Thêm nhà cung cấp'} onClose={() => setForm(null)}>
          <form onSubmit={save} className="space-y-3">
            {FIELDS.map((f) => <Field key={f.key} label={f.label} required={f.required} maxLength={f.max} value={form[f.key]} onChange={(v) => setForm({ ...form, [f.key]: v })} />)}
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Đang hợp tác</label>
            <Notice kind="error">{error}</Notice>
            <button className={primaryButton}>Lưu</button>
          </form>
        </Modal>
      )}
      {viewing && <SupplierReceipts supplier={viewing} onClose={() => setViewing(null)} />}
    </div>
  )
}

function SupplierReceipts({ supplier, onClose }: { supplier: Supplier; onClose: () => void }) {
  const { data, error } = useFetch<Receipt[]>(`/admin/suppliers/${supplier.id}/receipts`)
  return (
    <Modal wide title={`Phiếu nhập từ ${supplier.name}`} onClose={onClose}>
      <Notice kind="error">{error}</Notice>
      <ReceiptTable receipts={data ?? []} />
    </Modal>
  )
}
