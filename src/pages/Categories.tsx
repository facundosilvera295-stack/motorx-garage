import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight, Package } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Category } from '../types'
import CatalogImage from '../components/CatalogImage'
import { categoryFallbackImage } from '../lib/catalogImages'

export default function Categories() {
  const [categories, setCategories] = useState<(Category & { product_count: number })[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetch() {
      const { data: cats } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order')

      if (cats) {
        const withCounts = await Promise.all(
          cats.map(async (cat: Category) => {
            const { count } = await supabase
              .from('products')
              .select('*', { count: 'exact', head: true })
              .eq('category_id', cat.id)
              .eq('is_available', true)
            return { ...cat, product_count: count ?? 0 }
          })
        )
        setCategories(withCounts)
      }
      setLoading(false)
    }
    fetch()
  }, [])

  const categoryIcons: Record<string, string> = {
    amortiguadores: '🔧',
    filtros: '🛢️',
    frenos: '🛑',
    baterias: '🔋',
    aceites: '💧',
    'repuestos-motor': '⚙️',
    accesorios: '🚗',
    otros: '📦',
  }

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            <span className="text-red-500">Categorías</span>
          </h1>
          <p className="text-gray-400">Explora nuestros repuestos organizados por categoría</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-32 bg-[#1e1e1e] rounded-xl border border-[#2d2d2d] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <Link
                  to={`/productos?category=${cat.id}`}
                  className="group flex items-center gap-4 p-6 bg-[#1e1e1e] rounded-xl border border-[#2d2d2d] hover:border-red-500/30 hover:shadow-lg hover:shadow-red-500/5 transition-all duration-300"
                >
                  <div className="w-14 h-14 rounded-xl bg-red-500/10 flex items-center justify-center text-2xl shrink-0 group-hover:bg-red-500/20 transition-colors overflow-hidden">
                    <CatalogImage
                      src={cat.image_url}
                      fallbackSrc={categoryFallbackImage(cat.slug)}
                      alt=""
                      className="w-full h-full object-contain"
                      fallback={categoryIcons[cat.slug] || <Package className="w-6 h-6 text-red-500" />}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-semibold group-hover:text-red-500 transition-colors">
                      {cat.name}
                    </h3>
                    {cat.description && (
                      <p className="text-gray-500 text-sm truncate">{cat.description}</p>
                    )}
                    <p className="text-gray-400 text-xs mt-1">{cat.product_count} productos</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-red-500 group-hover:translate-x-1 transition-all shrink-0" />
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
