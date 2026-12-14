import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Category } from '../types'
import CatalogImage from '../components/CatalogImage'
import { categoryFallbackImage } from '../lib/catalogImages'

export default function Categories() {
  const [categories, setCategories] = useState<(Category & { product_count: number })[]>([])
  const [loading, setLoading] = useState(true)
  const reduceMotion = useReducedMotion()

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

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6 sm:mb-9">
          <h1 className="text-3xl sm:text-5xl tracking-tight font-bold text-white mb-2">
            Todas las <span className="text-red-400">categorías</span>
          </h1>
          <p className="text-gray-400">Explora nuestros repuestos organizados por categoría</p>
        </div>

        {loading ? (
          <div className="catalog-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="garage-category-card bg-[#1e1e1e] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="catalog-grid">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.id}
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: reduceMotion ? 0 : 0.35, delay: reduceMotion ? 0 : (i % 4) * 0.05 }}
              >
                <Link
                  to={`/productos?category=${cat.id}`}
                  className="garage-category-card group"
                >
                  <CatalogImage
                    src={cat.image_url}
                    fallbackSrc={categoryFallbackImage(cat.slug) || '/images/taller-motorx.webp'}
                    alt=""
                    className="garage-category-photo"
                  />
                  <div className="garage-category-caption">
                    <div className="min-w-0">
                      <p className="text-xs text-gray-300">{cat.product_count} {cat.product_count === 1 ? 'producto' : 'productos'}</p>
                      <h2 className="text-sm sm:text-lg font-bold text-white leading-snug">{cat.name}</h2>
                    </div>
                    <ChevronRight className="garage-category-arrow size-5 shrink-0 text-red-300" aria-hidden="true" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
