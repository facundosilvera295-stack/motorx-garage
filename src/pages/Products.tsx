import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Product, Category } from '../types'
import ProductCard from '../components/ProductCard'

interface ProductsProps {
  whatsappNumber: string
  onAddToCart: (product: Product) => void
}

export default function Products({ whatsappNumber, onAddToCart }: ProductsProps) {
  const [searchParams] = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '')
  const [sortBy, setSortBy] = useState('newest')

  useEffect(() => {
    supabase
      .from('categories')
      .select('*')
      .order('sort_order')
      .then(({ data }) => { if (data) setCategories(data) })
  }, [])

  useEffect(() => {
    fetchProducts()
  }, [selectedCategory, sortBy])

  async function fetchProducts() {
    setLoading(true)
    let query = supabase
      .from('products')
      .select('*, category:categories(*)')
      .eq('is_available', true)

    if (selectedCategory) {
      query = query.eq('category_id', selectedCategory)
    }

    switch (sortBy) {
      case 'price_asc': query = query.order('price', { ascending: true }); break
      case 'price_desc': query = query.order('price', { ascending: false }); break
      case 'name': query = query.order('name'); break
      default: query = query.order('created_at', { ascending: false })
    }

    const { data } = await query
    if (data) setProducts(data as Product[])
    setLoading(false)
  }

  const filtered = search
    ? products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
    : products

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            Nuestros <span className="text-red-500">Productos</span>
          </h1>
          <p className="text-gray-400">Encuentra el repuesto que necesitas para tu vehículo</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3 mb-8 p-4 bg-[#1e1e1e] rounded-xl border border-[#2d2d2d]">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Buscar repuestos..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-[#141414] border border-[#2d2d2d] rounded-lg text-white text-sm placeholder:text-gray-500 focus:outline-none focus:border-red-500/50 transition-colors"
            />
          </div>

          <div className="flex gap-3">
            <div className="relative">
              <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
              <select
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value)}
                className="pl-10 pr-8 py-2.5 bg-[#141414] border border-[#2d2d2d] rounded-lg text-white text-sm appearance-none focus:outline-none focus:border-red-500/50 transition-colors cursor-pointer min-w-[160px]"
              >
                <option value="">Todas las categorías</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="px-4 py-2.5 bg-[#141414] border border-[#2d2d2d] rounded-lg text-white text-sm appearance-none focus:outline-none focus:border-red-500/50 transition-colors cursor-pointer min-w-[140px]"
            >
              <option value="newest">Más recientes</option>
              <option value="price_asc">Menor precio</option>
              <option value="price_desc">Mayor precio</option>
              <option value="name">Nombre A-Z</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-[#1e1e1e] rounded-xl border border-[#2d2d2d] animate-pulse">
                <div className="aspect-square bg-[#2d2d2d] rounded-t-xl" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-[#2d2d2d] rounded w-3/4" />
                  <div className="h-3 bg-[#2d2d2d] rounded w-1/2" />
                  <div className="h-6 bg-[#2d2d2d] rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-lg">No se encontraron productos</p>
            {search && (
              <button onClick={() => setSearch('')} className="mt-3 text-red-500 hover:text-red-400 text-sm">
                Limpiar búsqueda
              </button>
            )}
          </div>
        ) : (
          <>
            <p className="text-gray-500 text-sm mb-4">{filtered.length} producto{filtered.length !== 1 ? 's' : ''}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filtered.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  whatsappNumber={whatsappNumber}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
