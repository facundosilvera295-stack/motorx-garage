import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Menu, X, ShoppingCart, Wrench } from 'lucide-react'

interface NavbarProps {
  cartCount: number
  onCartClick: () => void
}

const NAV_LINKS = [
  { to: '/', label: 'Inicio' },
  { to: '/productos', label: 'Productos' },
  { to: '/categorias', label: 'Categorías' },
  { to: '/ofertas', label: 'Ofertas' },
  { to: '/contacto', label: 'Contacto' },
]

export default function Navbar({ cartCount, onCartClick }: NavbarProps) {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  return (
    <nav onKeyDown={event => { if (event.key === 'Escape') setOpen(false) }} className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0a]/95 backdrop-blur-md border-b border-[#2d2d2d]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" onClick={() => setOpen(false)} className="flex items-center gap-2 group">
            <Wrench className="w-7 h-7 text-red-500 group-hover:rotate-12 transition-transform duration-300" />
            <span className="text-xl font-bold tracking-wider">
              <span className="text-white">MOTOR</span>
              <span className="text-red-500">X</span>
              <span className="text-gray-400 text-sm ml-1 font-normal">GARAGE</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(link => (
              <Link
                key={link.to}
                to={link.to}
                aria-current={location.pathname === link.to ? 'page' : undefined}
                className="garage-nav-link relative px-4 py-2 rounded-lg text-sm font-medium"
              >
                {location.pathname === link.to && (
                  <motion.span layoutId="garage-nav-indicator" className="garage-nav-indicator"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }} aria-hidden="true" />
                )}
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              aria-label={cartCount > 0 ? `Carrito, ${cartCount} ${cartCount === 1 ? 'producto' : 'productos'}` : 'Carrito'}
              onClick={() => { setOpen(false); onCartClick() }}
              className="relative p-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/5 transition-all duration-300"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span key={cartCount} className="garage-cart-count absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={open}
              aria-controls="garage-mobile-menu"
              onClick={() => setOpen(value => !value)}
              className="md:hidden p-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/5 transition-all"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      <div id="garage-mobile-menu" inert={!open} data-open={open} className="garage-mobile-menu md:hidden">
        <div className="min-h-0 overflow-hidden">
          <div className="px-4 py-3 space-y-1 bg-[#0a0a0a]/98 border-t border-[#2d2d2d]">
            {NAV_LINKS.map(link => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className={`block px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  location.pathname === link.to
                    ? 'text-red-500 bg-red-500/10'
                    : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  )
}
