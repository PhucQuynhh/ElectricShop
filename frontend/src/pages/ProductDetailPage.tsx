import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ShoppingCart } from 'lucide-react'
import { useFetch } from '../api/useFetch'
import { inputClass, Notice, primaryButton, ProductImage, secondaryButton } from '../components/ui'
import { useCart } from '../contexts/CartContext'
import { formatVnd, type ProductDetail } from '../types'

export default function ProductDetailPage() {
  const { slug } = useParams()
  const { data: p, error } = useFetch<ProductDetail>(`/products/slug/${slug}`)
  const { add } = useCart()
  const navigate = useNavigate()
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  if (error) return <div className="mx-auto max-w-3xl px-4 py-16"><Notice kind="error">{error}</Notice></div>
  if (!p) return <div className="py-20 text-center text-slate-500">Đang tải...</div>

  const addToCart = () => {
    add(
      { productId: p.id, sku: p.sku, name: p.name, unit: p.unit, price: p.effectivePrice, warrantyMonths: p.warrantyMonths, stockQuantity: p.stockQuantity },
      quantity,
    )
    setAdded(true)
  }
  const inStock = p.stockQuantity > 0

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <nav className="mb-4 text-sm text-slate-500">
        <Link to="/" className="hover:underline">Trang chủ</Link> / <Link to={`/products?categoryId=${p.categoryId}`} className="hover:underline">{p.categoryName}</Link> / {p.name}
      </nav>
      <div className="grid gap-8 rounded-lg border border-slate-200 bg-white p-6 md:grid-cols-2">
        <ProductImage src={p.imageUrl} alt={p.name} className="h-80 w-full" />
        <div>
          <h1 className="text-2xl font-bold">{p.name}</h1>
          <p className="mt-2 text-sm text-slate-600">{p.shortDescription}</p>
          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-bold text-accent">{formatVnd(p.effectivePrice)}</span>
            {p.salePrice != null && <span className="text-slate-400 line-through">{formatVnd(p.price)}</span>}
            <span className="text-sm text-slate-500">/ {p.unit}</span>
          </div>
          <dl className="mt-4 grid grid-cols-[130px_1fr] gap-y-2 text-sm [&_dt]:text-slate-500">
            <dt>Mã SKU</dt><dd className="font-mono">{p.sku}</dd>
            <dt>Thương hiệu</dt><dd>{p.brandName}</dd>
            <dt>Đơn vị tính</dt><dd>{p.unit}</dd>
            <dt>Tồn kho</dt><dd className={inStock ? 'text-green-700' : 'text-red-600'}>{inStock ? `Còn ${p.stockQuantity}` : 'Hết hàng'}</dd>
            <dt>Bảo hành</dt><dd>{p.warrantyMonths} tháng</dd>
          </dl>
          <div className="mt-5 flex items-center gap-3">
            <label htmlFor="qty" className="text-sm">Số lượng</label>
            <input
              id="qty" type="number" min={1} max={p.stockQuantity} value={quantity} disabled={!inStock}
              onChange={(e) => setQuantity(Math.max(1, Math.min(p.stockQuantity, Math.floor(Number(e.target.value)) || 1)))}
              className={`${inputClass} !w-24`}
            />
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button className={secondaryButton} disabled={!inStock} onClick={addToCart}><ShoppingCart className="h-4 w-4" /> Thêm vào giỏ</button>
            <button className={`${primaryButton} !bg-accent`} disabled={!inStock} onClick={() => { addToCart(); navigate('/cart') }}>Mua ngay</button>
            <Link className={secondaryButton} to={`/quote?sku=${encodeURIComponent(p.sku)}`}>Yêu cầu giá sỉ cho mã này</Link>
          </div>
          {added && <div className="mt-4"><Notice kind="success">Đã thêm vào giỏ. <Link to="/cart" className="font-semibold underline">Xem giỏ hàng</Link></Notice></div>}
        </div>
      </div>
      <section className="mt-6 rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="mb-3 text-lg font-bold">Thông số kỹ thuật</h2>
        <table className="w-full text-sm">
          <tbody>
            {p.specs.map((s) => (
              <tr key={s.key} className="odd:bg-slate-50">
                <th className="w-2/5 px-3 py-2 text-left font-medium text-slate-600">{s.key}</th>
                <td className="px-3 py-2">{s.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {p.description && <p className="mt-5 whitespace-pre-line text-sm leading-relaxed">{p.description}</p>}
      </section>
    </div>
  )
}
