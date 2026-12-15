import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Search, ShoppingCart, User as UserIcon, Zap, LogOut, ChevronDown, Menu } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useCart } from '../contexts/CartContext'
import { api } from '../api/client'
import type { Category } from '../types'

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout, isAdmin } = useAuth()
  const { totalCount } = useCart()
  const navigate = useNavigate()
  const [categories, setCategories] = useState<Category[]>([])
  const [keyword, setKeyword] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [megaOpen, setMegaOpen] = useState(false)

  useEffect(() => {
    api.get<Category[]>('/categories').then((r) => setCategories(r.data)).catch(() => {})
  }, [])

  const accountMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const onPointerDown = (e: PointerEvent) => {
      if (!accountMenuRef.current?.contains(e.target as Node)) setMenuOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  const search = (e: React.FormEvent) => {
    e.preventDefault()
    navigate(`/products?keyword=${encodeURIComponent(keyword)}`)
  }

  const navLink = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded text-sm font-medium ${isActive ? 'bg-[#1D4ED8] text-white' : 'text-white/90 hover:bg-white/10'}`

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      <header className="bg-[#0F4C81] text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4 flex-wrap">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl">
            <Zap className="w-7 h-7 text-yellow-400" />
            ElectroPro
          </Link>
          <form onSubmit={search} className="order-1 flex w-full md:order-none md:w-auto md:min-w-[220px] md:flex-1">
            <div className="relative flex-1">
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Tìm theo tên hoặc mã SKU..."
                className="w-full rounded-l-md px-4 py-2 text-sm text-slate-900 bg-white outline-none"
              />
              <button type="submit" aria-label="Tìm kiếm" className="absolute right-0 top-0 h-full px-3 bg-white rounded-r-md text-[#0F4C81]">
                <Search className="w-5 h-5" />
              </button>
            </div>
          </form>
          <nav className="order-last flex w-full items-center gap-1 lg:order-none lg:w-auto">
            <NavLink to="/products" className={navLink}>Sản phẩm</NavLink>
            <NavLink to="/quote" className={navLink}>Báo giá sỉ</NavLink>
            <NavLink to="/warranty" className={navLink}>Tra cứu bảo hành</NavLink>
          </nav>
          <Link to="/cart" aria-label="Giỏ hàng" className="relative ml-auto rounded p-2 hover:bg-white/10 md:ml-0">
            <ShoppingCart className="w-6 h-6" />
            {totalCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#EA580C] text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                {totalCount}
              </span>
            )}
          </Link>
          <div className="relative" ref={accountMenuRef}>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              className="flex items-center gap-1 p-2 hover:bg-white/10 rounded text-sm"
            >
              <UserIcon className="w-5 h-5" />
              <span className="hidden md:inline">{user ? user.fullName.split(' ').slice(-1)[0] : 'Tài khoản'}</span>
              <ChevronDown className="w-4 h-4" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 z-50 mt-1 w-52 bg-white text-slate-800 rounded-md shadow-lg py-1 text-sm">
                {user ? (
                  <>
                    <div className="px-4 py-2 border-b text-xs text-slate-500">{user.email || user.phone}</div>
                    {isAdmin && (
                      <Link to="/admin" className="block px-4 py-2 hover:bg-slate-100" onClick={() => setMenuOpen(false)}>
                        Trang quản trị
                      </Link>
                    )}
                    <Link to="/account" className="block px-4 py-2 hover:bg-slate-100" onClick={() => setMenuOpen(false)}>
                      Hồ sơ của tôi
                    </Link>
                    <button
                      onClick={() => { logout(); setMenuOpen(false); navigate('/') }}
                      className="w-full text-left px-4 py-2 hover:bg-slate-100 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" /> Đăng xuất
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="block px-4 py-2 hover:bg-slate-100" onClick={() => setMenuOpen(false)}>
                      Đăng nhập
                    </Link>
                    <Link to="/register" className="block px-4 py-2 hover:bg-slate-100" onClick={() => setMenuOpen(false)}>
                      Đăng ký
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="relative bg-brand-dark">
          <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-1.5 text-xs">
            <button
              onClick={() => setMegaOpen((o) => !o)}
              aria-expanded={megaOpen}
              className="flex items-center gap-1 whitespace-nowrap rounded bg-white/10 px-3 py-1 font-semibold hover:bg-white/20"
            >
              <Menu className="h-4 w-4" /> Danh mục sản phẩm
            </button>
            {categories.map((c) => (
              <Link key={c.id} to={`/products?categoryId=${c.id}`} className="hidden whitespace-nowrap rounded px-2 py-1 text-white/80 hover:bg-white/10 hover:text-white md:block">
                {c.name}
              </Link>
            ))}
          </div>
          {megaOpen && (
            <div className="absolute inset-x-0 top-full border-t border-slate-200 bg-white text-ink shadow-xl">
              <div className="mx-auto grid max-w-7xl gap-2 p-4 sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((c) => (
                  <Link key={c.id} to={`/products?categoryId=${c.id}`} onClick={() => setMegaOpen(false)} className="rounded-md p-3 hover:bg-slate-50">
                    <div className="font-semibold text-brand">{c.name}</div>
                    <div className="text-xs text-slate-500">{c.description}</div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="bg-[#0F172A] text-slate-300 mt-8">
        <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div>
            <div className="flex items-center gap-2 font-bold text-white text-lg">
              <Zap className="w-6 h-6 text-yellow-400" /> ElectroPro
            </div>
            <p className="mt-2">Chuyên phân phối thiết bị điện dân dụng chính hãng cho khách lẻ và nhà thầu.</p>
          </div>
          <div>
            <div className="font-semibold text-white mb-2">Cam kết</div>
            <ul className="space-y-1">
              <li>Hàng chính hãng đầy đủ CO/CQ</li>
              <li>Xuất hóa đơn VAT đầy đủ</li>
              <li>Giao nhanh công trình</li>
              <li>Bảo hành điện tử</li>
            </ul>
          </div>
          <div>
            <div className="font-semibold text-white mb-2">Liên hệ</div>
            <ul className="space-y-1">
              <li>Hotline: 0901 000 001</li>
              <li>Email: lienhe@electropro.vn</li>
              <li>Địa chỉ: 123 Giải Phóng, Hai Bà Trưng, Hà Nội</li>
            </ul>
          </div>
        </div>
        <div className="text-center text-xs text-slate-500 py-3 border-t border-slate-700">
          © 2026 ElectroPro. Mọi quyền được bảo lưu.
        </div>
      </footer>
    </div>
  )
}
