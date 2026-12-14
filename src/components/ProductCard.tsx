import { ShoppingCart, MessageCircle } from 'lucide-react'
import SpeedLabel from './SpeedLabel'
import { motion, useReducedMotion } from 'framer-motion'
import type { Product } from '../types'
import CatalogImage from './CatalogImage'
import { productFallbackImage } from '../lib/catalogImages'
import { formatPrice, buildWhatsAppUrl } from '../lib/format'

interface ProductCardProps {
  product: Product
  whatsappNumber: string
  onAddToCart: (product: Product) => void
}

export default function ProductCard({ product, whatsappNumber, onAddToCart }: ProductCardProps) {
  const reduceMotion = useReducedMotion()
  const showEntrance = !reduceMotion
  const whatsappMsg = `Hola, me interesa el producto: ${product.name} (${formatPrice(product.price)}). ¿Está disponible?`

  return (
    <motion.div
      initial={showEntrance ? { opacity: 0, y: 14 } : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: showEntrance ? 0.38 : 0, ease: [0.22, 0.61, 0.36, 1] }}
      className="garage-product-card group h-full flex flex-col bg-[#1e1e1e] rounded-xl overflow-hidden border border-[#2d2d2d]"
    >
      <div className="catalog-product-media relative overflow-hidden">
        <CatalogImage
          src={product.image_url}
          fallbackSrc={productFallbackImage(product.slug)}
          alt={product.name}
          className="garage-product-photo w-full h-full object-contain"
        />
        {product.is_offer && product.offer_label && (
          <span className="absolute top-2 left-2 px-2 py-1 bg-red-600 text-white text-[11px] font-bold rounded-full">
            {product.offer_label}
          </span>
        )}
        {!product.is_available && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-white font-bold text-lg">Agotado</span>
          </div>
        )}
      </div>

      <div className="p-2.5 sm:p-4 flex flex-1 flex-col gap-2 sm:gap-3 min-w-0">
        {product.category && (
          <span className="truncate text-[11px] sm:text-xs text-gray-400 uppercase tracking-wider">
            {product.category.name}
          </span>
        )}
        <h3 className="text-white font-semibold text-[13px] sm:text-sm leading-snug line-clamp-2 min-h-[2.25rem]">
          {product.name}
        </h3>
        {product.description && (
          <p className="text-gray-400 text-xs line-clamp-1 sm:line-clamp-2">{product.description}</p>
        )}

        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0">
          <span className="text-red-400 font-bold text-sm sm:text-lg">{formatPrice(product.price)}</span>
          {product.original_price && product.original_price > product.price && (
            <span className="text-gray-400 text-xs sm:text-sm line-through">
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

        <div className="flex gap-1.5 sm:gap-2 pt-1 mt-auto">
          <button
            onClick={() => onAddToCart(product)}
            disabled={!product.is_available || product.stock <= 0}
            className="garage-speed-button garage-action flex-1 flex items-center justify-center gap-2 px-2 sm:px-3 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-gray-700 disabled:text-gray-500 text-white text-xs sm:text-sm font-medium rounded-lg transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
          >
            <ShoppingCart className="hidden sm:block w-4 h-4" aria-hidden="true" />
            <SpeedLabel>Agregar</SpeedLabel>
          </button>
          <a
            aria-label={`Consultar por WhatsApp por ${product.name}`}
            href={buildWhatsAppUrl(whatsappNumber, whatsappMsg)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center px-2 sm:px-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all duration-300 hover:scale-[1.05] active:scale-[0.98]"
          >
            <MessageCircle className="w-4 h-4" />
          </a>
        </div>
      </div>
    </motion.div>
  )
}
