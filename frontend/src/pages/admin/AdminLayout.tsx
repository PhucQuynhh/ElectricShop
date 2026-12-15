import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { ArrowDownToLine, ArrowUpFromLine, ClipboardList, FileText, History, LayoutDashboard, Menu, MessageSquareQuote, Package, Truck, Zap } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

const GROUPS = [
  { title: 'Tổng quan', items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard }] },
  {
    title: 'Bán hàng',
    items: [
      { to: '/admin/products', label: 'Sản phẩm', icon: Package },
      { to: '/admin/orders', label: 'Đơn hàng', icon: ClipboardList },
      { to: '/admin/quotes', label: 'Báo giá sỉ', icon: MessageSquareQuote },
    ],
  },
  { title: 'Hóa đơn', items: [{ to: '/admin/invoices', label: 'Quản lý hóa đơn', icon: FileText }] },
  {
    title: 'Kho hàng',
    items: [
      { to: '/admin/suppliers', label: 'Nhà cung cấp', icon: Truck },
      { to: '/admin/inventory/import', label: 'Phiếu nhập kho', icon: ArrowDownToLine },
      { to: '/admin/inventory/export', label: 'Phiếu xuất kho', icon: ArrowUpFromLine },
      { to: '/admin/inventory/movements', label: 'Thẻ kho', icon: History },
    ],
  },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-brand-dark text-white md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:overflow-y-auto">
        <div className="flex items-center justify-between p-4">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold"><Zap className="h-6 w-6 text-yellow-400" /> ElectroPro</Link>
          <button className="md:hidden" aria-label="Mở menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}><Menu /></button>
        </div>
        <nav className={`${open ? 'block' : 'hidden'} space-y-4 px-3 pb-6 md:block`}>
          {GROUPS.map((g) => (
            <div key={g.title}>
              <div className="px-3 pb-1 text-xs font-semibold uppercase text-white/50">{g.title}</div>
              {g.items.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} end={to === '/admin'} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-2 rounded px-3 py-2 text-sm ${isActive ? 'bg-brand-light' : 'text-white/80 hover:bg-white/10'}`}>
                  <Icon className="h-4 w-4" /> {label}
                </NavLink>
              ))}
            </div>
          ))}
          <div className="border-t border-white/10 px-3 pt-4 text-sm">
            <div className="text-white/60">{user?.fullName}</div>
            <button onClick={logout} className="mt-1 hover:underline">Đăng xuất</button>
          </div>
        </nav>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-6"><Outlet /></main>
    </div>
  )
}
