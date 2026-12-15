import { Link } from 'react-router-dom'
import { formatVnd, type ProductCard } from '../types'
import { ProductImage } from './ui'

export default function ProductCardView({ product: p }: { product: ProductCard }) {
  return (
    <Link to={`/products/${p.slug}`} className="flex flex-col rounded-lg border border-slate-200 bg-white p-4 transition hover:border-brand-light hover:shadow-md">
      <ProductImage src={p.imageUrl} alt={p.name} className="h-32 w-full" />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-brand">{p.sku}</span>
        <span className="text-slate-500">{p.brandName}</span>
      </div>
      <div className="mt-2 flex-1 text-sm font-medium">{p.name}</div>
      <div className="mt-1 line-clamp-1 text-xs text-slate-500">{p.shortDescription}</div>
      <div className="mt-3 flex flex-wrap items-baseline gap-x-2">
        <span className="font-bold text-accent">{formatVnd(p.effectivePrice)}</span>
        {p.salePrice != null && <span className="text-xs text-slate-400 line-through">{formatVnd(p.price)}</span>}
        <span className="text-xs text-slate-500">/{p.unit}</span>
      </div>
      <div className={`mt-1 text-xs ${p.stockQuantity > 0 ? 'text-green-700' : 'text-red-600'}`}>
        {p.stockQuantity > 0 ? `Còn ${p.stockQuantity} ${p.unit.toLowerCase()}` : 'Hết hàng'}
      </div>
    </Link>
  )
}
