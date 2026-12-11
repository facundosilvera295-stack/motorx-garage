import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Tag } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Product } from '../types'
import ProductCard from '../components/ProductCard'

interface OffersProps {
  whatsappNumber: string
  onAddToCart: (product: Product) => void
}

export default function Offers({ whatsappNumber, onAddToCart }: OffersProps) {
  const [offers, setOffers] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('products')
      .select('*, category:categories(*)')
      .eq('is_offer', true)
      .eq('is_available', true)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setOffers(data as Product[])
        setLoading(false)
      })
  }, [])

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mb-10 p-8 sm:p-12 bg-gradient-to-r from-red-500/20 via-red-500/10 to-orange-500/10 rounded-2xl border border-red-500/20 overflow-hidden"
        >
          <div className="absolute top-4 right-4 opacity-10">
            <Tag className="w-32 h-32 text-red-500" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            <span className="text-red-500">Ofertas</span> Especiales
          </h1>
          <p className="text-gray-300 max-w-lg">
            Aprovecha los mejores descuentos en repuestos automotrices de calidad
          </p>
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-[#1e1e1e] rounded-xl border border-[#2d2d2d] animate-pulse">
                <div className="aspect-square bg-[#2d2d2d] rounded-t-xl" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-[#2d2d2d] rounded w-3/4" />
                  <div className="h-6 bg-[#2d2d2d] rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : offers.length === 0 ? (
          <div className="text-center py-20">
            <Tag className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">No hay ofertas disponibles en este momento</p>
            <p className="text-gray-500 text-sm mt-2">Vuelve pronto para ver nuevas promociones</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {offers.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                whatsappNumber={whatsappNumber}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
