import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronDown, Search, SlidersHorizontal } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Product, Category } from '../types'
import ProductCard from '../components/ProductCard'
import CatalogPicker from '../components/CatalogPicker'

interface ProductsProps {
  whatsappNumber: string
  onAddToCart: (product: Product) => void
}

type Filter = 'q' | 'category' | 'sort' | 'min' | 'max' | 'stock' | 'offer'

const pageSize = 500
const filterKeys: Filter[] = ['q', 'category', 'sort', 'min', 'max', 'stock', 'offer']
const fieldClass = 'w-full min-w-0 rounded-lg border border-[#49383a] bg-[#151213] px-2.5 py-2.5 text-sm text-white focus-visible:outline-2 focus-visible:outline-red-400'
const nameOrder = new Intl.Collator('es-PY', { sensitivity: 'base', numeric: true })
const sortOptions = [
  { value: 'newest', label: 'Más recientes' },
  { value: 'price_asc', label: 'Menor precio' },
  { value: 'price_desc', label: 'Mayor precio' },
  { value: 'name', label: 'Nombre A–Z' },
]
const sorters: Record<string, (a: Product, b: Product) => number> = {
  newest: (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at),
  price_asc: (a, b) => a.price - b.price,
  price_desc: (a, b) => b.price - a.price,
  name: (a, b) => nameOrder.compare(a.name, b.name),
}

function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

function priceValue(value: string) {
  return /^\d{1,12}$/.test(value) ? Number(value) : null
}

export default function Products({ whatsappNumber, onAddToCart }: ProductsProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function fetchCatalog() {
      const { data: categoryRows } = await supabase.from('categories').select('*')
        .order('sort_order').abortSignal(controller.signal)
      if (categoryRows && !controller.signal.aborted) setCategories(categoryRows as Category[])

      const allProducts: Product[] = []
      let count: number
      do {
        const { data, error } = await supabase.from('products').select('*, category:categories(*)')
          .eq('is_available', true).order('id')
          .range(allProducts.length, allProducts.length + pageSize - 1)
          .abortSignal(controller.signal)
        if (controller.signal.aborted) return
        if (error) {
          setLoadFailed(true)
          setLoading(false)
          return
        }
        count = data?.length ?? 0
        allProducts.push(...(data as Product[] ?? []))
      } while (count === pageSize)
      setProducts(allProducts)
      setLoading(false)
    }

    void fetchCatalog()
    return () => controller.abort()
  }, [])

  const search = searchParams.get('q') || ''
  const category = searchParams.get('category') || ''
  const requestedSort = searchParams.get('sort') || 'newest'
  const sort = Object.hasOwn(sorters, requestedSort) ? requestedSort : 'newest'
  const min = priceValue(searchParams.get('min') || '')
  const max = priceValue(searchParams.get('max') || '')
  const stockOnly = searchParams.get('stock') === '1'
  const offersOnly = searchParams.get('offer') === '1'
  const invalidRange = min !== null && max !== null && min > max
  const searchTerm = normalizeSearch(search.trim())
  const filterCount = Number(min !== null || max !== null) + Number(stockOnly) + Number(offersOnly)
  const active = filterKeys.some(key => searchParams.has(key))

  const filtered = products.filter(product =>
    (!category || product.category_id === category) &&
    (min === null || product.price >= min) &&
    (max === null || product.price <= max) &&
    (!stockOnly || product.stock > 0) &&
    (!offersOnly || product.is_offer) &&
    (!searchTerm || normalizeSearch(product.name + ' ' + (product.description || '')).includes(searchTerm)),
  ).sort(sorters[sort])

  function setFilter(key: Filter, value: string) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    setSearchParams(next, { replace: true })
  }

  function clearFilters() {
    const next = new URLSearchParams(searchParams)
    filterKeys.forEach(key => next.delete(key))
    setSearchParams(next, { replace: true })
  }

  return (
    <div className="pt-22 sm:pt-24 pb-12 sm:pb-16 min-h-screen">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="mb-5 sm:mb-8">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white mb-2">
            Nuestros <span className="text-red-400">productos</span>
          </h1>
          <p className="text-gray-400">Encontrá el repuesto que necesitás para tu vehículo.</p>
        </div>

        <section aria-label="Filtros del catálogo" className="mb-5 rounded-[1.35rem] border border-[#433234] bg-[#201819] p-3 sm:p-4">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,.65fr)_minmax(0,.65fr)]">
            <label className="relative col-span-2 sm:col-span-1">
              <span className="sr-only">Buscar repuestos</span>
              <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-gray-400 pointer-events-none" aria-hidden="true" />
              <input type="search" placeholder="Buscar repuestos…" value={search}
                onChange={event => setFilter('q', event.target.value)} className={fieldClass + ' pl-8'} />
            </label>
            <CatalogPicker label="Categoría" value={category}
              options={[{ value: '', label: 'Categorías' }, ...categories.map(item => ({ value: item.id, label: item.name }))]}
              onChange={value => setFilter('category', value)}
            />
            <CatalogPicker label="Ordenar productos" value={sort} options={sortOptions} alignEnd
              onChange={value => setFilter('sort', value === 'newest' ? '' : value)}
            />
          </div>

          <details className="garage-catalog-filters mt-2 border-t border-[#433234]">
            <summary className="flex items-center gap-2 min-h-11 cursor-pointer text-sm font-semibold text-white">
              <SlidersHorizontal className="size-4 text-red-400" aria-hidden="true" />
              Más filtros
              {filterCount > 0 && <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-xs text-red-200">{filterCount}</span>}
              <ChevronDown className="garage-filters-chevron size-4 ml-auto text-gray-400" aria-hidden="true" />
            </summary>
            <div className="grid grid-cols-2 gap-x-2.5 gap-y-3 pb-2 max-w-2xl">
              <label className="text-xs sm:text-sm text-gray-300">
                Precio mínimo (Gs.)
                <input type="text" inputMode="numeric" minLength={1} maxLength={12} placeholder="Desde" value={min ?? ''}
                  onChange={event => setFilter('min', event.target.value.replace(/\D/g, ''))} className={fieldClass + ' mt-1'} />
              </label>
              <label className="text-xs sm:text-sm text-gray-300">
                Precio máximo (Gs.)
                <input type="text" inputMode="numeric" minLength={1} maxLength={12} placeholder="Hasta" value={max ?? ''}
                  onChange={event => setFilter('max', event.target.value.replace(/\D/g, ''))} className={fieldClass + ' mt-1'} />
              </label>
              <label className="flex gap-2 items-center min-h-9 text-sm text-gray-200">
                <input type="checkbox" checked={stockOnly} onChange={event => setFilter('stock', event.target.checked ? '1' : '')} className="size-4 accent-red-500" />
                Con stock
              </label>
              <label className="flex gap-2 items-center min-h-9 text-sm text-gray-200">
                <input type="checkbox" checked={offersOnly} onChange={event => setFilter('offer', event.target.checked ? '1' : '')} className="size-4 accent-red-500" />
                Solo ofertas
              </label>
            </div>
          </details>
        </section>

        {!loading && !loadFailed && (
          <div className="mb-3 flex min-h-8 items-center justify-between gap-3">
            <p className="text-sm text-gray-300" role="status">
              {filtered.length === products.length ? filtered.length : `${filtered.length} de ${products.length}`} {filtered.length === 1 && products.length === 1 ? 'producto' : 'productos'}
            </p>
            {active && <button type="button" onClick={clearFilters} className="text-sm text-red-300 hover:text-white">Limpiar filtros</button>}
          </div>
        )}

        {loading ? (
          <div className="catalog-grid" aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="rounded-xl border border-[#2d2d2d] bg-[#1e1e1e] animate-pulse">
                <div className="catalog-product-media rounded-t-xl" />
                <div className="p-3 space-y-2">
                  <div className="h-3 rounded w-3/4 bg-[#343034]" />
                  <div className="h-4 rounded w-1/3 bg-[#343034]" />
                </div>
              </div>
            ))}
          </div>
        ) : loadFailed ? (
          <p role="alert" className="text-center py-10 text-gray-300">No pudimos cargar el catálogo. Recargá la página para volver a intentar.</p>
        ) : invalidRange || filtered.length === 0 ? (
          <p className="text-center py-10 text-gray-300">
            {invalidRange ? 'El precio mínimo debe ser menor o igual al máximo.' : 'No encontramos productos con esos filtros.'}
          </p>
        ) : (
          <div className="catalog-grid">
            {filtered.map(product => (
              <ProductCard key={product.id} product={product} whatsappNumber={whatsappNumber} onAddToCart={onAddToCart} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
