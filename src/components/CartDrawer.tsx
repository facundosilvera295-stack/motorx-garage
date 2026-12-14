import { X, Minus, Plus, Trash2, MessageCircle, ShoppingCart } from 'lucide-react'
import SpeedLabel from './SpeedLabel'
import { Link, useLocation } from 'react-router-dom'
import type { CartItem } from '../types'
import CatalogImage from './CatalogImage'
import { productFallbackImage } from '../lib/catalogImages'
import { formatPrice, buildWhatsAppUrl } from '../lib/format'

interface CartDrawerProps {
  open: boolean
  onClose: () => void
  items: CartItem[]
  total: number
  whatsappNumber: string
  onRemove: (id: string) => void
  onUpdateQuantity: (id: string, qty: number) => void
  onClear: () => void
}

export default function CartDrawer({ open, onClose, items, total, whatsappNumber, onRemove, onUpdateQuantity, onClear }: CartDrawerProps) {
  const { pathname, search, hash } = useLocation()
  const catalogDestination = pathname === '/productos' ? { pathname, search, hash } : '/productos'

  const buildOrderMessage = () => {
    let msg = '¡Hola! Me gustaría consultar por los siguientes productos:\n\n'
    items.forEach((item, i) => {
      msg += `${i + 1}. ${item.product.name} x${item.quantity} - ${formatPrice(item.product.price * item.quantity)}\n`
    })
    msg += `\nTotal estimado: ${formatPrice(total)}\n\n¿Están disponibles?`
    return msg
  }

  return (
    <>
      <div className="garage-cart-backdrop fixed inset-0 z-50" data-open={open} onClick={onClose} aria-hidden="true" />
      <div
        inert={!open}
        className={`fixed top-0 right-0 h-dvh w-full max-w-md bg-[#141414] border-l border-[#2d2d2d] z-50 transform garage-cart-drawer transition-transform ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b border-[#2d2d2d]">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-red-500" />
              <h2 className="text-lg font-bold text-white">Mi Carrito</h2>
              <span className="text-sm text-gray-400">({items.length})</span>
            </div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-all">
              <X className="w-5 h-5" />
            </button>
          </div>

          {items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-500 p-8">
              <ShoppingCart className="w-16 h-16 mb-4 opacity-30" />
              <p className="text-lg font-medium">Carrito vacío</p>
              <p className="text-sm mt-1">Agrega productos para comenzar</p>
            </div>
          ) : (
            <>
              <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
                {items.map(item => (
                  <div key={item.product.id} className="flex gap-3 bg-[#1e1e1e] rounded-lg p-3 border border-[#2d2d2d]">
                    <div className="w-16 h-16 rounded-lg bg-[#0a0a0a] overflow-hidden shrink-0">
                      <CatalogImage src={item.product.image_url} fallbackSrc={productFallbackImage(item.product.slug)}
                        alt="" className="w-full h-full object-contain" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-white text-sm font-medium truncate">{item.product.name}</h4>
                      <p className="text-red-500 font-bold text-sm">{formatPrice(item.product.price)}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <button
                          onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                          className="p-1 rounded bg-[#2d2d2d] text-gray-400 hover:text-white hover:bg-[#3d3d3d] transition-all"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-white text-sm w-6 text-center">{item.quantity}</span>
                        <button
                          onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                          className="p-1 rounded bg-[#2d2d2d] text-gray-400 hover:text-white hover:bg-[#3d3d3d] transition-all"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => onRemove(item.product.id)}
                          className="p-1 rounded text-gray-500 hover:text-red-500 hover:bg-red-500/10 transition-all ml-auto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-white font-bold text-sm">{formatPrice(item.product.price * item.quantity)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-[#2d2d2d] space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Total:</span>
                  <span className="text-2xl font-bold text-white">{formatPrice(total)}</span>
                </div>
                <Link
                  to="/finalizar-compra"
                  onClick={onClose}
                  className="garage-speed-button flex items-center justify-center gap-2 w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors"
                >
                  <SpeedLabel>Finalizar compra</SpeedLabel>
                </Link>
                <a
                  href={buildWhatsAppUrl(whatsappNumber, buildOrderMessage())}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="garage-speed-button flex items-center justify-center gap-2 w-full py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg transition-all duration-300 hover:scale-[1.01] active:scale-[0.99]"
                >
                  <MessageCircle className="w-5 h-5" />
                  <SpeedLabel>Consultar por WhatsApp</SpeedLabel>
                </a>
                <Link
                  to={catalogDestination}
                  onClick={onClose}
                  className="garage-speed-button flex items-center justify-center gap-2 w-full py-2.5 border border-[#3d3d3d] hover:border-red-500/40 hover:bg-red-500/10 text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <SpeedLabel>Seguir agregando</SpeedLabel>
                </Link>
                <button
                  onClick={onClear}
                  className="w-full py-2 text-sm text-gray-400 hover:text-red-400 transition-all"
                >
                  Vaciar carrito
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}
