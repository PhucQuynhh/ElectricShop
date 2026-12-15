import { Link } from 'react-router-dom'
import { useFetch } from '../../api/useFetch'
import { Notice, Table } from '../../components/ui'
import { formatVnd, type Dashboard } from '../../types'

export default function DashboardPage() {
  const { data: d, error } = useFetch<Dashboard>('/admin/dashboard')
  if (error) return <Notice kind="error">{error}</Notice>
  if (!d) return <p className="text-slate-500">Đang tải...</p>
  const cards = [
    { label: 'Doanh thu (đơn hoàn tất, chưa VAT)', value: formatVnd(d.revenue), to: '/admin/orders' },
    { label: 'Tổng đơn hàng', value: d.orderCount, sub: `${d.pendingOrderCount} chờ xác nhận`, to: '/admin/orders' },
    { label: 'Giá trị tồn kho (giá vốn)', value: formatVnd(d.inventoryValue), to: '/admin/inventory/movements' },
    { label: 'Hóa đơn chờ phát hành', value: d.draftInvoiceCount, to: '/admin/invoices' },
    { label: 'Yêu cầu báo giá mới', value: d.newQuoteCount, to: '/admin/quotes' },
    { label: 'Sản phẩm dưới định mức', value: d.lowStockProducts.length, to: '/admin/inventory/import' },
  ]
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Tổng quan</h1>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className="rounded-lg border border-slate-200 bg-white p-5 hover:border-brand-light">
            <div className="text-sm text-slate-500">{c.label}</div>
            <div className="mt-1 text-2xl font-bold text-brand">{c.value}</div>
            {c.sub && <div className="text-xs text-slate-500">{c.sub}</div>}
          </Link>
        ))}
      </div>
      <section>
        <h2 className="mb-2 font-semibold">Cảnh báo sắp hết hàng</h2>
        <Table head={['SKU', 'Sản phẩm', 'Tồn kho', 'Định mức tối thiểu']} empty={d.lowStockProducts.length === 0}>
          {d.lowStockProducts.map((p) => (
            <tr key={p.id}>
              <td className="font-mono text-xs">{p.sku}</td>
              <td>{p.name}</td>
              <td className="font-semibold text-red-600">{p.stockQuantity} {p.unit}</td>
              <td>{p.minStockThreshold}</td>
            </tr>
          ))}
        </Table>
      </section>
    </div>
  )
}
