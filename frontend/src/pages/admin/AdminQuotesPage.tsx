import { useState } from 'react'
import { api, errorMessage } from '../../api/client'
import { query, useFetch } from '../../api/useFetch'
import { inputClass, Notice, Table } from '../../components/ui'
import type { Quote } from '../../types'
import { formatDateTime, QUOTE_STATUS } from '../../utils/labels'

export default function AdminQuotesPage() {
  const [status, setStatus] = useState('')
  const { data, error: loadError, reload } = useFetch<Quote[]>(`/admin/quotes?${query({ status })}`)
  const [error, setError] = useState('')

  const update = async (id: number, next: string) => {
    setError('')
    try {
      await api.patch(`/admin/quotes/${id}/status`, null, { params: { status: next } })
      reload()
    } catch (err) {
      setError(errorMessage(err))
    }
  }
  const options = Object.entries(QUOTE_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Yêu cầu báo giá sỉ</h1>
      <select className={`${inputClass} max-w-48`} aria-label="Lọc trạng thái" value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">Tất cả trạng thái</option>{options}
      </select>
      <Notice kind="error">{loadError || error}</Notice>
      <Table head={['Ngày gửi', 'Khách hàng', 'Liên hệ', 'Công trình', 'Nội dung', 'Trạng thái']} empty={data?.length === 0}>
        {data?.map((r) => (
          <tr key={r.id} className="align-top">
            <td className="whitespace-nowrap">{formatDateTime(r.createdAt)}</td>
            <td>{r.customerName}<div className="text-xs text-slate-500">{r.companyName}</div></td>
            <td>{r.phone}<div className="text-xs text-slate-500">{r.email}</div></td>
            <td>{r.projectType}</td>
            <td className="min-w-56 max-w-md whitespace-pre-line">{r.note}</td>
            <td>
              <select className={`${inputClass} !w-36`} aria-label={`Trạng thái của ${r.customerName}`} value={r.status} onChange={(e) => update(r.id, e.target.value)}>{options}</select>
            </td>
          </tr>
        ))}
      </Table>
    </div>
  )
}
