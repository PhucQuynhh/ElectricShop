import { useState } from 'react'
import { api, errorMessage } from '../api/client'
import { Field, Notice, primaryButton, Table } from '../components/ui'
import type { WarrantyResponse } from '../types'
import { formatDate } from '../utils/labels'

export default function WarrantyPage() {
  const [q, setQ] = useState('')
  const [results, setResults] = useState<WarrantyResponse[] | null>(null)
  const [error, setError] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      setResults((await api.get<WarrantyResponse[]>('/warranty', { params: { q } })).data)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-4 text-xl font-bold">Tra cứu bảo hành điện tử</h1>
      <form onSubmit={submit} className="mb-6 flex items-end gap-3 rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex-1"><Field label="Mã đơn hàng hoặc số điện thoại" required placeholder="EP-20261214-001 hoặc 0912345678" value={q} onChange={setQ} /></div>
        <button className={primaryButton}>Tra cứu</button>
      </form>
      <Notice kind="error">{error}</Notice>
      {results?.length === 0 && <Notice kind="info">Không tìm thấy đơn hàng. Vui lòng nhập đầy đủ mã đơn hoặc số điện thoại đặt hàng.</Notice>}
      <div className="space-y-6">
        {results?.map((r) => (
          <section key={r.orderCode}>
            <div className="mb-2 text-sm"><b className="font-mono">{r.orderCode}</b> · Ngày mua {formatDate(r.orderDate)} · SĐT {r.maskedPhone}</div>
            <Table head={['SKU', 'Sản phẩm', 'SL', 'Hạn bảo hành', 'Tình trạng']}>
              {r.items.map((i) => (
                <tr key={i.sku}>
                  <td className="font-mono text-xs">{i.sku}</td>
                  <td>{i.productName}</td>
                  <td>{i.quantity}</td>
                  <td>{formatDate(i.warrantyExpireDate)}</td>
                  <td className={i.stillUnderWarranty ? 'text-green-700' : 'text-red-600'}>{i.stillUnderWarranty ? 'Còn bảo hành' : 'Hết bảo hành'}</td>
                </tr>
              ))}
            </Table>
          </section>
        ))}
      </div>
    </div>
  )
}
