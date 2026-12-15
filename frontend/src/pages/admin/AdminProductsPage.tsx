import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { api, errorMessage } from '../../api/client'
import { query, useFetch } from '../../api/useFetch'
import { dangerButton, Field, inputClass, Label, Modal, Notice, Pagination, primaryButton, secondaryButton, Table } from '../../components/ui'
import { formatVnd, type AdminProduct, type Brand, type Category, type PageResponse, type SpecPair } from '../../types'

const UNITS = ['Cái', 'Bộ', 'Cuộn', 'Mét', 'Hộp']
const SPEC_KEYS = ['Công suất', 'Điện áp', 'Dòng định mức', 'Tiêu chuẩn bảo vệ IP', 'Chất liệu', 'Xuất xứ']

const EMPTY = {
  id: 0, sku: '', name: '', categoryId: '', brandId: '', unit: 'Cái', costPrice: '', price: '', salePrice: '',
  minStockThreshold: '10', warrantyMonths: '12', imageUrl: '', shortDescription: '', description: '', active: true,
  specs: [] as SpecPair[],
}
type Form = typeof EMPTY

function toForm({ product: p, costPrice, minStockThreshold, active }: AdminProduct): Form {
  return {
    id: p.id, sku: p.sku, name: p.name, categoryId: String(p.categoryId), brandId: String(p.brandId), unit: p.unit,
    costPrice: String(costPrice), price: String(p.price), salePrice: p.salePrice == null ? '' : String(p.salePrice),
    minStockThreshold: String(minStockThreshold), warrantyMonths: String(p.warrantyMonths), imageUrl: p.imageUrl ?? '',
    shortDescription: p.shortDescription ?? '', description: p.description ?? '', active, specs: p.specs,
  }
}

export default function AdminProductsPage() {
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(0)
  const { data, error: loadError, reload } = useFetch<PageResponse<AdminProduct>>(`/admin/products?${query({ keyword, page })}`)
  const { data: categories } = useFetch<Category[]>('/categories')
  const { data: brands } = useFetch<Brand[]>('/brands')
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
  const save = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form) return
    const { id, ...rest } = form
    const body = {
      ...rest,
      categoryId: Number(form.categoryId), brandId: Number(form.brandId), costPrice: Number(form.costPrice), price: Number(form.price),
      salePrice: form.salePrice === '' ? null : Number(form.salePrice),
      minStockThreshold: Number(form.minStockThreshold), warrantyMonths: Number(form.warrantyMonths),
      imageUrl: form.imageUrl || null,
    }
    run(() => (id ? api.put(`/admin/products/${id}`, body) : api.post('/admin/products', body)))
  }
  const set = (change: Partial<Form>) => setForm((f) => f && { ...f, ...change })
  const setSpec = (index: number, change: Partial<SpecPair>) =>
    form && set({ specs: form.specs.map((s, i) => (i === index ? { ...s, ...change } : s)) })

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Quản lý sản phẩm</h1>
        <button className={primaryButton} onClick={() => { setError(''); setForm(EMPTY) }}><Plus className="h-4 w-4" /> Thêm sản phẩm</button>
      </div>
      <input className={`${inputClass} max-w-sm`} placeholder="Tìm theo tên hoặc SKU" aria-label="Tìm sản phẩm" value={keyword} onChange={(e) => { setKeyword(e.target.value); setPage(0) }} />
      <Notice kind="error">{loadError || (!form && error)}</Notice>
      <Table head={['SKU', 'Sản phẩm', 'ĐVT', 'Giá vốn', 'Giá bán', 'Giá KM', 'Tồn', 'Trạng thái', '']} empty={data?.content.length === 0}>
        {data?.content.map((row) => {
          const { product: p } = row
          return (
            <tr key={p.id} className={row.active ? '' : 'text-slate-400'}>
              <td className="whitespace-nowrap font-mono text-xs">{p.sku}</td>
              <td className="min-w-48">{p.name}<div className="text-xs text-slate-500">{p.categoryName} · {p.brandName}</div></td>
              <td>{p.unit}</td>
              <td className="whitespace-nowrap">{formatVnd(row.costPrice)}</td>
              <td className="whitespace-nowrap">{formatVnd(p.price)}</td>
              <td className="whitespace-nowrap">{formatVnd(p.salePrice)}</td>
              <td className={p.stockQuantity <= row.minStockThreshold ? 'font-semibold text-red-600' : ''}>{p.stockQuantity}</td>
              <td className="whitespace-nowrap">{row.active ? 'Đang bán' : 'Ngừng bán'}</td>
              <td>
                <div className="flex justify-end gap-2 whitespace-nowrap">
                  <button className={secondaryButton} onClick={() => { setError(''); setForm(toForm(row)) }}>Sửa</button>
                  {row.active && <button className={dangerButton} onClick={() => window.confirm(`Ngừng bán "${p.name}"?`) && run(() => api.delete(`/admin/products/${p.id}`))}>Ngừng bán</button>}
                </div>
              </td>
            </tr>
          )
        })}
      </Table>
      <Pagination page={page} totalPages={data?.totalPages ?? 0} onChange={setPage} />

      {form && (
        <Modal wide title={form.id ? `Sửa ${form.sku}` : 'Thêm sản phẩm'} onClose={() => setForm(null)}>
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Mã SKU" required maxLength={50} value={form.sku} onChange={(sku) => set({ sku })} />
              <div className="sm:col-span-2"><Field label="Tên sản phẩm" required maxLength={200} value={form.name} onChange={(name) => set({ name })} /></div>
              <Label text="Danh mục" required>
                <select required className={inputClass} value={form.categoryId} onChange={(e) => set({ categoryId: e.target.value })}>
                  <option value="">Chọn</option>{categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Label>
              <Label text="Thương hiệu" required>
                <select required className={inputClass} value={form.brandId} onChange={(e) => set({ brandId: e.target.value })}>
                  <option value="">Chọn</option>{brands?.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </Label>
              <Label text="Đơn vị tính" required>
                <select className={inputClass} value={form.unit} onChange={(e) => set({ unit: e.target.value })}>{UNITS.map((u) => <option key={u}>{u}</option>)}</select>
              </Label>
              <Field label="Giá vốn (₫)" required type="number" min={0} step="any" value={form.costPrice} onChange={(costPrice) => set({ costPrice })} />
              <Field label="Giá bán (₫)" required type="number" min={0} value={form.price} onChange={(price) => set({ price })} />
              <Field label="Giá khuyến mãi (₫)" type="number" min={0} value={form.salePrice} onChange={(salePrice) => set({ salePrice })} />
              <Field label="Tồn tối thiểu" required type="number" min={0} value={form.minStockThreshold} onChange={(minStockThreshold) => set({ minStockThreshold })} />
              <Field label="Bảo hành (tháng)" required type="number" min={0} value={form.warrantyMonths} onChange={(warrantyMonths) => set({ warrantyMonths })} />
              <Field label="URL ảnh" maxLength={300} value={form.imageUrl} onChange={(imageUrl) => set({ imageUrl })} />
            </div>
            <Field label="Mô tả ngắn" maxLength={500} value={form.shortDescription} onChange={(shortDescription) => set({ shortDescription })} />
            <Label text="Mô tả chi tiết"><textarea rows={3} className={inputClass} value={form.description} onChange={(e) => set({ description: e.target.value })} /></Label>
            <fieldset className="space-y-2">
              <legend className="mb-1 text-sm font-medium">Thông số kỹ thuật</legend>
              <datalist id="spec-keys">{SPEC_KEYS.map((k) => <option key={k} value={k} />)}</datalist>
              {form.specs.map((s, i) => (
                <div key={i} className="flex gap-2">
                  <input required list="spec-keys" placeholder="Thông số" aria-label="Tên thông số" className={inputClass} value={s.key} onChange={(e) => setSpec(i, { key: e.target.value })} />
                  <input required placeholder="Giá trị" aria-label="Giá trị thông số" className={inputClass} value={s.value} onChange={(e) => setSpec(i, { value: e.target.value })} />
                  <button type="button" aria-label="Xóa thông số" className="p-2 text-red-600" onClick={() => set({ specs: form.specs.filter((_, j) => j !== i) })}><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
              <button type="button" className={secondaryButton} onClick={() => set({ specs: [...form.specs, { key: '', value: '' }] })}>Thêm thông số</button>
            </fieldset>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.active} onChange={(e) => set({ active: e.target.checked })} /> Đang bán</label>
            <Notice kind="info">Tồn kho chỉ thay đổi qua phiếu nhập/xuất để giữ lịch sử minh bạch.</Notice>
            <Notice kind="error">{error}</Notice>
            <button className={primaryButton}>Lưu sản phẩm</button>
          </form>
        </Modal>
      )}
    </div>
  )
}
