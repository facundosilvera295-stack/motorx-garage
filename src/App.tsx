import { useEffect, useRef, useState } from 'react'
import { MotionConfig, useReducedMotion } from 'framer-motion'
import { BrowserRouter, Navigate, Routes, Route, useLocation, useNavigationType } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import GarageDoor from './components/GarageDoor'
import Home from './pages/Home'
import Products from './pages/Products'
import Categories from './pages/Categories'
import Offers from './pages/Offers'
import Contact from './pages/Contact'
import Checkout from './pages/Checkout'
import AdminLogin from './pages/admin/AdminLogin'
import AdminLayout from './pages/admin/AdminLayout'
import AdminProducts from './pages/admin/AdminProducts'
import AdminCategories from './pages/admin/AdminCategories'
import AdminOffers from './pages/admin/AdminOffers'
import AdminOrders from './pages/admin/AdminOrders'
import AdminSettings from './pages/admin/AdminSettings'
import { useCart } from './hooks/useCart'
import { useSiteConfig } from './hooks/useSiteConfig'
import type { Product } from './types'

function AppContent() {
  const location = useLocation()
  const navigationType = useNavigationType()
  const previousPath = useRef(location.pathname)
  useEffect(() => {
    if (previousPath.current === location.pathname) return
    previousPath.current = location.pathname
    if (navigationType !== 'POP' && !location.hash) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname, location.hash, navigationType])

  const isAdmin = location.pathname.startsWith('/admin')
  const { items, addItem, removeItem, updateQuantity, clearCart, completeOrder, total, count } = useCart()
  const { config } = useSiteConfig()
  const [cartOpen, setCartOpen] = useState(false)
  const [garageOpening, setGarageOpening] = useState(false)
  const reduceMotion = useReducedMotion()

  const whatsappNumber = config.whatsapp_number || '+595000000000'

  const handleAddToCart = (product: Product) => {
    addItem(product)
    setCartOpen(true)
  }

  if (isAdmin) {
    return (
      <Routes>
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminProducts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="offers" element={<AdminOffers />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Route>
      </Routes>
    )
  }

  return (
    <>
      <Navbar cartCount={count} onCartClick={() => setCartOpen(true)} />
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={items}
        total={total}
        whatsappNumber={whatsappNumber}
        onRemove={removeItem}
        onUpdateQuantity={updateQuantity}
        onClear={clearCart}
      />
      <div className="garage-hardware garage-hardware-down" aria-hidden="true">
        <i /><i /><i />
      </div>
      <div className="garage-hardware garage-hardware-up" aria-hidden="true">
        <i /><i /><i />
      </div>
      <div key={location.pathname} className="garage-page-enter">
        <Routes>
          <Route path="/" element={<Home whatsappNumber={whatsappNumber} config={config} onAddToCart={handleAddToCart} onOpenGarage={() => { if (!reduceMotion) setGarageOpening(true) }} />} />
          <Route path="/productos" element={<Products whatsappNumber={whatsappNumber} onAddToCart={handleAddToCart} />} />
          <Route path="/categorias" element={<Categories />} />
          <Route path="/ofertas" element={<Offers whatsappNumber={whatsappNumber} onAddToCart={handleAddToCart} />} />
          <Route path="/finalizar-compra" element={<Checkout items={items} total={total} onOrderPlaced={completeOrder} />} />
          <Route path="/contacto" element={<Contact config={config} />} />
        </Routes>
      </div>
      <Footer />
      {garageOpening && <GarageDoor onOpened={() => setGarageOpening(false)} />}
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <AppContent />
      </MotionConfig>
    </BrowserRouter>
  )
}
