import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal } from 'lucide-react'
import { query, useFetch } from '../api/useFetch'
import ProductCardView from '../components/ProductCardView'
import { inputClass, Notice, Pagination, secondaryButton } from '../components/ui'
import type { Brand, Category, PageResponse, ProductCard } from '../types'

export default function ProductListPage() {
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const categoryId = params.get('categoryId') ?? ''
  const { data, error } = useFetch<PageResponse<ProductCard>>(`/products?${params}`)
  const { data: categories } = useFetch<Category[]>('/categories')
  const { data: brands } = useFetch<Brand[]>('/brands')
  const { data: specFilters } = useFetch<Record<string, string[]>>(`/products/spec-filters?${query({ categoryId })}`)
  const selectedSpecs = params.getAll('spec')

  const update = (change: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(params)
    change(next)
    next.delete('page')
    setParams(next)
  }
  const set = (key: string, value: string) =>
    update((next) => {
      if (value) next.set(key, value)
      else next.delete(key)
      if (key === 'categoryId') next.delete('spec')
    })
  const toggleSpec = (spec: string) =>
    update((next) => {
      next.delete('spec')
      const specs = selectedSpecs.includes(spec) ? selectedSpecs.filter((s) => s !== spec) : [...selectedSpecs, spec]
      specs.forEach((s) => next.append('spec', s))
    })

  const applyPrice = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    update((next) => {
      for (const key of ['minPrice', 'maxPrice']) {
        const value = String(form.get(key) ?? '')
        if (value) next.set(key, value)
        else next.delete(key)
      }
    })
  }

  const keyword = params.get('keyword')
  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[260px_1fr]">
      <aside>
        <button className={`${secondaryButton} w-full lg:hidden`} onClick={() => setFiltersOpen((o) => !o)} aria-expanded={filtersOpen}>
          <SlidersHorizontal className="h-4 w-4" /> Bộ lọc
        </button>
        <div className={`${filtersOpen ? 'block' : 'hidden'} mt-3 space-y-5 rounded-lg border border-slate-200 bg-white p-4 lg:mt-0 lg:block`}>
          <FilterSelect label="Danh mục" value={categoryId} options={categories ?? []} onChange={(v) => set('categoryId', v)} />
          <FilterSelect label="Thương hiệu" value={params.get('brandId') ?? ''} options={brands ?? []} onChange={(v) => set('brandId', v)} />
          <form key={`${params.get('minPrice')}-${params.get('maxPrice')}`} onSubmit={applyPrice}>
            <div className="mb-2 text-sm font-semibold">Khoảng giá (₫)</div>
            <div className="flex gap-2">
              <input name="minPrice" type="number" min={0} placeholder="Từ" aria-label="Giá từ" defaultValue={params.get('minPrice') ?? ''} className={inputClass} />
              <input name="maxPrice" type="number" min={0} placeholder="Đến" aria-label="Giá đến" defaultValue={params.get('maxPrice') ?? ''} className={inputClass} />
            </div>
            <button className={`${secondaryButton} mt-2 w-full`}>Áp dụng giá</button>
          </form>
          {Object.entries(specFilters ?? {}).map(([key, values]) => (
            <fieldset key={key}>
              <legend className="mb-2 text-sm font-semibold">{key}</legend>
              <div className="space-y-1.5">
                {values.map((value) => (
                  <label key={value} className="flex cursor-pointer items-center gap-2 text-sm">
                    <input type="checkbox" checked={selectedSpecs.includes(`${key}:${value}`)} onChange={() => toggleSpec(`${key}:${value}`)} />
                    {value}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <button className={`${secondaryButton} w-full`} onClick={() => setParams({})}>Xóa bộ lọc</button>
        </div>
      </aside>
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-bold">
            {keyword ? `Kết quả cho "${keyword}"` : 'Sản phẩm'}{' '}
            <span className="text-sm font-normal text-slate-500">({data?.totalElements ?? 0} sản phẩm)</span>
          </h1>
          <select aria-label="Sắp xếp" value={params.get('sort') ?? 'newest'} onChange={(e) => set('sort', e.target.value)} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm">
            <option value="newest">Mới nhất</option>
            <option value="price_asc">Giá tăng dần</option>
            <option value="price_desc">Giá giảm dần</option>
          </select>
        </div>
        <Notice kind="error">{error}</Notice>
        {data?.content.length === 0 && <div className="rounded-lg bg-white p-12 text-center text-slate-500">Không có sản phẩm phù hợp</div>}
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
          {data?.content.map((p) => <ProductCardView key={p.id} product={p} />)}
        </div>
        <Pagination
          page={data?.page ?? 0}
          totalPages={data?.totalPages ?? 0}
          onChange={(page) => {
            const next = new URLSearchParams(params)
            next.set('page', String(page))
            setParams(next)
            window.scrollTo(0, 0)
          }}
        />
      </section>
    </div>
  )
}

function FilterSelect({ label, value, options, onChange }: { label: string; value: string; options: { id: number; name: string }[]; onChange: (v: string) => void }) {
  return (
    <label className="block text-sm">
      <span className="mb-2 block font-semibold">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
        <option value="">Tất cả</option>
        {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </select>
    </label>
  )
}
