import { useEffect, useState } from 'react'
import { Outlet, Link, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { Package, Tags, Tag, Settings, ShoppingBag, LogOut, Menu, X } from 'lucide-react'
import GarageLogo from '../../components/GarageLogo'
import { supabase } from '../../lib/supabase'
import { isMotorxAdmin } from '../../lib/admin'

const NAV = [
  { to: '/admin/dashboard', icon: Package, label: 'Productos' },
  { to: '/admin/categories', icon: Tags, label: 'Categorías' },
  { to: '/admin/offers', icon: Tag, label: 'Ofertas' },
  { to: '/admin/orders', icon: ShoppingBag, label: 'Pedidos' },
  { to: '/admin/settings', icon: Settings, label: 'Configuración' },
]

export default function AdminLayout() {
  const [authorized, setAuthorized] = useState<boolean | null>(null)
  const [logoutError, setLogoutError] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    let active = true
    let revision = 0

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      const current = ++revision
      if (!session) {
        setAuthorized(false)
        return
      }

      if (event === 'INITIAL_SESSION') {
        void supabase.auth.getUser().then(({ data, error }) => {
          if (active && current === revision) setAuthorized(!error && isMotorxAdmin(data.user))
        })
      } else {
        setAuthorized(isMotorxAdmin(session.user))
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  async function handleLogout() {
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    if (error) {
      setLogoutError(true)
      return
    }
    navigate('/admin', { replace: true })
  }

  if (authorized === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
        <div className="animate-spin w-8 h-8 border-2 border-red-500/30 border-t-red-500 rounded-full" />
      </div>
    )
  }

  if (!authorized) return <Navigate to="/admin" replace />

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex">
      {/* Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}
      <aside className={`fixed lg:sticky lg:top-0 lg:self-start lg:h-screen inset-y-0 left-0 w-64 shrink-0 bg-[#141414] border-r border-[#2d2d2d] z-40 transform transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between h-16 px-4 border-b border-[#2d2d2d]">
          <Link to="/" className="flex items-center gap-2">
            <GarageLogo className="size-8 shrink-0 object-contain" />
            <span className="text-sm font-bold">
              <span className="text-white">MOTOR</span>
              <span className="text-red-500">X</span>
              <span className="text-gray-500 ml-1 font-normal text-xs">ADMIN</span>
            </span>
          </Link>
          <button aria-label="Cerrar menú" onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-3 space-y-1">
          {NAV.map(item => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                location.pathname === item.to
                  ? 'bg-red-500/10 text-red-500'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-[#2d2d2d]">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-gray-400 hover:text-red-500 hover:bg-red-500/5 transition-all"
          >
            <LogOut className="w-4 h-4" />
            Cerrar Sesión
          </button>
          {logoutError && <p role="alert" className="mt-2 text-sm text-red-400">No se pudo cerrar la sesión. Volvé a intentar.</p>}
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0">
        <header className="h-16 flex items-center px-4 border-b border-[#2d2d2d] lg:px-6">
          <button aria-label="Abrir menú" onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-gray-400 hover:text-white mr-3">
            <Menu className="w-5 h-5" />
          </button>
          <h2 className="text-white font-semibold">
            {NAV.find(n => n.to === location.pathname)?.label || 'Panel'}
          </h2>
        </header>
        <main className="p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
