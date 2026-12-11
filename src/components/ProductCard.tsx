import { ShoppingCart, MessageCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import type { Product } from '../types'
import { formatPrice, buildWhatsAppUrl } from '../lib/format'

interface ProductCardProps {
  product: Product
  whatsappNumber: string
  onAddToCart: (product: Product) => void
}

export default function ProductCard({ product, whatsappNumber, onAddToCart }: ProductCardProps) {
  const whatsappMsg = `Hola, me interesa el producto: ${product.name} (${formatPrice(product.price)}). ¿Está disponible?`

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className="group bg-[#1e1e1e] rounded-xl overflow-hidden border border-[#2d2d2d] hover:border-red-500/30 hover:shadow-lg hover:shadow-red-500/5 transition-all duration-300"
    >
      <div className="relative aspect-square bg-[#141414] overflow-hidden">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-600">
            <ShoppingCart className="w-16 h-16" />
          </div>
        )}
        {product.is_offer && product.offer_label && (
          <span className="absolute top-3 left-3 px-3 py-1 bg-red-500 text-white text-xs font-bold rounded-full">
            {product.offer_label}
          </span>
        )}
        {!product.is_available && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-white font-bold text-lg">Agotado</span>
          </div>
        )}
      </div>

      <div className="p-4 space-y-3">
        {product.category && (
          <span className="text-xs text-gray-500 uppercase tracking-wider">
            {product.category.name}
          </span>
        )}
        <h3 className="text-white font-semibold text-sm leading-tight line-clamp-2 min-h-[2.5rem]">
          {product.name}
        </h3>
        {product.description && (
          <p className="text-gray-400 text-xs line-clamp-2">{product.description}</p>
        )}

        <div className="flex items-baseline gap-2">
          <span className="text-red-500 font-bold text-lg">{formatPrice(product.price)}</span>
          {product.original_price && product.original_price > product.price && (
            <span className="text-gray-500 text-sm line-through">
              {formatPrice(product.original_price)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 text-xs">
          {product.stock > 0 ? (
            <span className="text-green-400">En stock ({product.stock})</span>
          ) : (
            <span className="text-red-400">Sin stock</span>
          )}
        </div>

        <div className="flex gap-2 pt-1">
          <button
            onClick={() => onAddToCart(product)}
            disabled={!product.is_available || product.stock <= 0}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 bg-red-500 hover:bg-red-600 disabled:bg-gray-700 disabled:text-gray-500 text-white text-sm font-medium rounded-lg transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
          >
            <ShoppingCart className="w-4 h-4" />
            Agregar
          </button>
          <a
            href={buildWhatsAppUrl(whatsappNumber, whatsappMsg)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center p-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all duration-300 hover:scale-[1.05] active:scale-[0.98]"
          >
            <MessageCircle className="w-4 h-4" />
          </a>
        </div>
      </div>
    </motion.div>
  )
}
