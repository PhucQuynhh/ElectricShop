import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { api, errorMessage } from '../../api/client'
import { useFetch } from '../../api/useFetch'
import ReceiptTable from '../../components/ReceiptTable'
import { Field, inputClass, Label, Notice, primaryButton, secondaryButton } from '../../components/ui'
import { formatVnd, type AdminProduct, type PageResponse, type Receipt, type Supplier } from '../../types'

const REASONS = {
  import: ['Nhập hàng định kỳ', 'Kiểm kê điều chỉnh'],
  export: ['Xuất công trình', 'Xuất hủy hàng lỗi', 'Kiểm kê điều chỉnh'],
}
interface Line { productId: string; quantity: string; unitPrice: string }
const EMPTY_LINE: Line = { productId: '', quantity: '1', unitPrice: '' }

export default function ReceiptPage({ type }: { type: 'import' | 'export' }) {
  const isImport = type === 'import'
  const { data: receipts, error: loadError, reload } = useFetch<Receipt[]>(`/admin/inventory/${type}`)
  const { data: products, reload: reloadProducts } = useFetch<PageResponse<AdminProduct>>('/admin/products?size=1000')
  const { data: suppliers } = useFetch<Supplier[]>(isImport ? '/admin/suppliers' : null)
  const [supplierId, setSupplierId] = useState('')
  const [reason, setReason] = useState(REASONS[type][0])
  const [note, setNote] = useState('')
  const [lines, setLines] = useState<Line[]>([EMPTY_LINE])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [busy, setBusy] = useState(false)

  const find = (id: string) => products?.content.find((p) => String(p.product.id) === id)
  const setLine = (index: number, change: Partial<Line>) => setLines((all) => all.map((l, i) => (i === index ? { ...l, ...change } : l)))
  const total = lines.reduce((sum, l) => sum + Number(l.quantity) * Number(l.unitPrice), 0)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    setSuccess('')
    try {
      const { data } = await api.post<Receipt>(`/admin/inventory/${type}`, {
        supplierId: isImport ? Number(supplierId) : null,
        reason,
        note,
        items: lines.map((l) => ({ productId: Number(l.productId), quantity: Number(l.quantity), unitPrice: Number(l.unitPrice) })),
      })
      setSuccess(`Đã lập phiếu ${data.receiptCode}`)
      setLines([EMPTY_LINE])
      setNote('')
      reload()
      reloadProducts()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">{isImport ? 'Phiếu nhập kho' : 'Phiếu xuất kho'}</h1>
      <form onSubmit={submit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
        <div className="grid gap-3 sm:grid-cols-3">
          {isImport && (
            <Label text="Nhà cung cấp" required>
              <select required className={inputClass} value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
                <option value="">Chọn nhà cung cấp</option>
                {suppliers?.filter((s) => s.active).map((s) => <option key={s.id} value={s.id}>{s.code} — {s.name}</option>)}
              </select>
            </Label>
          )}
          <Label text="Lý do" required>
            <select className={inputClass} value={reason} onChange={(e) => setReason(e.target.value)}>{REASONS[type].map((r) => <option key={r}>{r}</option>)}</select>
          </Label>
          <Field label="Ghi chú" maxLength={300} value={note} onChange={setNote} />
        </div>
        <div className="space-y-2">
          {lines.map((l, i) => {
            const stock = find(l.productId)?.product.stockQuantity
            return (
              <div key={i} className="grid grid-cols-2 items-center gap-2 sm:grid-cols-[1fr_90px_140px_130px_auto]">
                <select
                  required aria-label="Sản phẩm" className={`${inputClass} col-span-2 sm:col-span-1`} value={l.productId}
                  onChange={(e) => setLine(i, { productId: e.target.value, unitPrice: String(find(e.target.value)?.costPrice ?? '') })}
                >
                  <option value="">Chọn sản phẩm</option>
                  {products?.content.map(({ product: p }) => <option key={p.id} value={p.id}>{p.sku} — {p.name} (tồn {p.stockQuantity})</option>)}
                </select>
                <input required type="number" min={1} max={isImport ? undefined : stock} aria-label="Số lượng" placeholder="SL" className={inputClass} value={l.quantity} onChange={(e) => setLine(i, { quantity: e.target.value })} />
                <input required type="number" min={0} step="any" aria-label="Đơn giá" placeholder="Đơn giá" className={inputClass} value={l.unitPrice} onChange={(e) => setLine(i, { unitPrice: e.target.value })} />
                <div className="text-right text-sm">{formatVnd(Number(l.quantity) * Number(l.unitPrice))}</div>
                <button type="button" aria-label="Xóa dòng" disabled={lines.length === 1} className="justify-self-end p-2 text-red-600 disabled:opacity-30" onClick={() => setLines((all) => all.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></button>
              </div>
            )
          })}
          <button type="button" className={secondaryButton} onClick={() => setLines((all) => [...all, EMPTY_LINE])}><Plus className="h-4 w-4" /> Thêm dòng</button>
        </div>
        <Notice kind="error">{error}</Notice>
        <Notice kind="success">{success}</Notice>
        <div className="flex items-center justify-between">
          <div>Tổng: <b className="text-accent">{formatVnd(total)}</b></div>
          <button className={primaryButton} disabled={busy}>{isImport ? 'Nhập kho' : 'Xuất kho'}</button>
        </div>
      </form>
      <section>
        <h2 className="mb-2 font-semibold">Lịch sử phiếu</h2>
        <Notice kind="error">{loadError}</Notice>
        <ReceiptTable receipts={receipts ?? []} />
      </section>
    </div>
  )
}
