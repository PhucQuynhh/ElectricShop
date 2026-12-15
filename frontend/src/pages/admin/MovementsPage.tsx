import { useState } from 'react'
import { query, useFetch } from '../../api/useFetch'
import { Field, inputClass, Label, Notice, Pagination, Table } from '../../components/ui'
import type { PageResponse, StockMovement } from '../../types'
import { formatDateTime, MOVEMENT_TYPE } from '../../utils/labels'

export default function MovementsPage() {
  const [filter, setFilter] = useState({ sku: '', movementType: '', fromDate: '', toDate: '' })
  const [page, setPage] = useState(0)
  const { data, error } = useFetch<PageResponse<StockMovement>>(`/admin/inventory/movements?${query({ ...filter, page })}`)
  const set = (change: Partial<typeof filter>) => {
    setFilter((f) => ({ ...f, ...change }))
    setPage(0)
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Thẻ kho / Lịch sử biến động</h1>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Field label="SKU / Tên sản phẩm" value={filter.sku} onChange={(sku) => set({ sku })} />
        <Label text="Loại biến động">
          <select className={inputClass} value={filter.movementType} onChange={(e) => set({ movementType: e.target.value })}>
            <option value="">Tất cả</option>{Object.entries(MOVEMENT_TYPE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Label>
        <Field label="Từ ngày" type="date" value={filter.fromDate} onChange={(fromDate) => set({ fromDate })} />
        <Field label="Đến ngày" type="date" value={filter.toDate} onChange={(toDate) => set({ toDate })} />
      </div>
      <Notice kind="error">{error}</Notice>
      <Table head={['Thời gian', 'Sản phẩm', 'Loại', 'Thay đổi', 'Tồn trước', 'Tồn sau', 'Chứng từ', 'Người tạo', 'Ghi chú']} empty={data?.content.length === 0}>
        {data?.content.map((m) => (
          <tr key={m.id}>
            <td className="whitespace-nowrap">{formatDateTime(m.createdAt)}</td>
            <td className="min-w-48">{m.productName}<div className="font-mono text-xs text-slate-500">{m.sku}</div></td>
            <td className="whitespace-nowrap">{MOVEMENT_TYPE[m.movementType] ?? m.movementType}</td>
            <td className={`font-semibold ${m.quantityChange > 0 ? 'text-green-700' : 'text-red-600'}`}>{m.quantityChange > 0 && '+'}{m.quantityChange}</td>
            <td>{m.stockBefore}</td>
            <td>{m.stockAfter}</td>
            <td className="whitespace-nowrap font-mono text-xs">{m.referenceCode}</td>
            <td>{m.createdByName}</td>
            <td>{m.note}</td>
          </tr>
        ))}
      </Table>
      <Pagination page={page} totalPages={data?.totalPages ?? 0} onChange={setPage} />
    </div>
  )
}
