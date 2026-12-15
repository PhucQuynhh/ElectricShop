import { Link } from 'react-router-dom'
import { ShieldCheck, FileText, Truck, BadgeCheck, PackageSearch, ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../api/client'
import type { Brand, Category, ProductCard } from '../types'
import ProductCardView from '../components/ProductCardView'

export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [products, setProducts] = useState<ProductCard[]>([])

  useEffect(() => {
    api.get('/categories').then((r) => setCategories(r.data)).catch(() => {})
    api.get('/products/best-sellers').then((r) => setProducts(r.data)).catch(() => {})
    api.get('/brands').then((r) => setBrands(r.data)).catch(() => {})
  }, [])

  const commitments = [
    { icon: BadgeCheck, title: 'Hàng chính hãng CO/CQ', desc: 'Đầy đủ giấy chứng nhận xuất xứ' },
    { icon: FileText, title: 'Xuất VAT đầy đủ', desc: 'Hóa đơn GTGT cho công ty & nhà thầu' },
    { icon: Truck, title: 'Giao nhanh công trình', desc: 'Vận chuyển tận công trường' },
    { icon: ShieldCheck, title: 'Bảo hành điện tử', desc: 'Tra cứu bảo hành trực tuyến' },
  ]

  return (
    <div>
      <section className="bg-gradient-to-r from-[#0F4C81] to-[#1D4ED8] text-white">
        <div className="max-w-7xl mx-auto px-4 py-14">
          <h1 className="text-3xl md:text-4xl font-bold">Thiết bị điện dân dụng chính hãng</h1>
          <p className="mt-3 text-white/85 max-w-2xl">
            Công tắc, ổ cắm, đèn LED, dây cáp điện, aptomat, ống luồn dây — dành cho cả khách lẻ và nhà thầu công trình.
            Tra cứu nhanh mã SKU, thông số kỹ thuật, xuất hóa đơn VAT đầy đủ.
          </p>
          <div className="mt-6 flex gap-3">
            <Link to="/products" className="bg-white text-[#0F4C81] font-semibold px-6 py-2.5 rounded-md hover:bg-slate-100">
              Mua sắm ngay
            </Link>
            <Link to="/quote" className="border border-white/60 px-6 py-2.5 rounded-md hover:bg-white/10 font-semibold">
              Yêu cầu báo giá sỉ
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 -mt-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {commitments.map((c) => (
            <div key={c.title} className="bg-white rounded-lg shadow p-4 flex items-start gap-3">
              <c.icon className="w-8 h-8 text-[#0F4C81] shrink-0" />
              <div>
                <div className="font-semibold text-sm">{c.title}</div>
                <div className="text-xs text-slate-500">{c.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-10">
        <h2 className="text-xl font-bold mb-4">Danh mục nổi bật</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?categoryId=${cat.id}`}
              className="bg-white rounded-lg shadow hover:shadow-md p-4 text-center hover:border-[#1D4ED8] border-2 border-transparent"
            >
              <PackageSearch className="w-8 h-8 mx-auto text-[#0F4C81]" />
              <div className="mt-2 text-sm font-medium">{cat.name}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 pb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Sản phẩm bán chạy</h2>
          <Link to="/products" className="text-sm text-[#1D4ED8] flex items-center gap-1 hover:underline">
            Xem tất cả <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {products.map((p) => <ProductCardView key={p.id} product={p} />)}
        </div>
      </section>

      <section className="bg-[#0F4C81] text-white">
        <div className="max-w-7xl mx-auto px-4 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">Bạn là nhà thầu / đơn vị thi công?</h2>
            <p className="text-white/80 text-sm mt-1">Nhận báo giá sỉ ưu đãi theo dự án và tải bảng giá CSV mới nhất.</p>
          </div>
          <Link to="/quote" className="bg-[#EA580C] font-semibold px-6 py-2.5 rounded-md hover:bg-orange-600">
            Nhận báo giá sỉ
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <h2 className="mb-4 text-xl font-bold">Thương hiệu đối tác</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {brands.map((b) => (
            <Link key={b.id} to={`/products?brandId=${b.id}`} className="flex h-20 items-center justify-center rounded-lg border border-slate-200 bg-white text-lg font-bold text-slate-500 hover:text-brand">
              {b.logoUrl ? <img src={b.logoUrl} alt={b.name} className="max-h-12" /> : b.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
