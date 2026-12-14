import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogIn, AlertCircle } from 'lucide-react'
import GarageLogo from '../../components/GarageLogo'
import { supabase } from '../../lib/supabase'
import { isMotorxAdmin } from '../../lib/admin'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    let active = true
    void supabase.auth.getUser().then(({ data }) => {
      if (active && isMotorxAdmin(data.user)) navigate('/admin/dashboard', { replace: true })
    })
    return () => { active = false }
  }, [navigate])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setLoading(false)

    if (authError) {
      setError(authError.status === 400 || authError.status === 401
        ? 'Revisá tu correo y contraseña e intentá de nuevo.'
        : 'No se pudo conectar con el servicio de acceso. Volvé a intentar.')
      return
    }

    if (!isMotorxAdmin(data.user)) {
      await supabase.auth.signOut({ scope: 'local' })
      setError('Esta cuenta no tiene permiso para administrar MOTORX GARAGE.')
      return
    }

    navigate('/admin/dashboard', { replace: true })
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[#0a0a0a]">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-500/10 rounded-2xl mb-4">
            <GarageLogo className="size-12 object-contain" />
          </div>
          <h1 className="text-2xl font-bold text-white">Panel Administrador</h1>
          <p className="text-gray-400 text-sm mt-1">MOTORX GARAGE</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4 p-6 bg-[#1e1e1e] rounded-xl border border-[#2d2d2d]">
          {error && (
            <div role="alert" className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <div>
            <label htmlFor="admin-email" className="block text-sm text-gray-400 mb-1.5">Correo electrónico</label>
            <input
              id="admin-email"
              autoComplete="username"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2.5 bg-[#141414] border border-[#2d2d2d] rounded-lg text-white text-sm focus:outline-none focus:border-red-500/50 transition-colors"
              placeholder="admin@example.com"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-sm text-gray-400 mb-1.5">Contraseña</label>
            <input
              id="admin-password"
              autoComplete="current-password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2.5 bg-[#141414] border border-[#2d2d2d] rounded-lg text-white text-sm focus:outline-none focus:border-red-500/50 transition-colors"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 bg-red-500 hover:bg-red-600 disabled:bg-gray-700 text-white font-medium rounded-lg transition-all duration-300"
          >
            {loading ? (
              <span className="animate-spin w-5 h-5 border-2 border-white/30 border-t-white rounded-full" />
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                Iniciar Sesión
              </>
            )}
          </button>
        </form>
        <Link to="/" className="block mt-5 text-center text-sm text-gray-400 hover:text-white">Volver a la tienda</Link>
      </div>
    </div>
  )
}
