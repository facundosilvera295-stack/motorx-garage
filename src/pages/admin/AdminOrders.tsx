import { useEffect, useState } from 'react'
import { ShoppingBag, Eye, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { formatPrice } from '../../lib/format'
import type { Order } from '../../types'

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [viewing, setViewing] = useState<Order | null>(null)

  useEffect(() => { fetch() }, [])

  async function fetch() {
    setLoading(true)
    const { data, error: loadError } = await supabase.from('orders').select('*').order('created_at', { ascending: false })
    if (loadError) setError('No se pudieron cargar los pedidos.')
    if (data) setOrders(data as Order[])
    setLoading(false)
  }

  async function updateStatus(id: string, status: string) {
    setSaving(true)
    setError('')
    const { error: saveError } = await supabase.from('orders').update({ status }).eq('id', id).select('id').single()
    if (saveError) {
      setError('No se pudo cambiar el estado del pedido.')
    } else {
      setOrders(current => current.map(order => order.id === id ? { ...order, status } : order))
    }
    setSaving(false)
  }

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-500/10 text-yellow-400',
    confirmed: 'bg-blue-500/10 text-blue-400',
    completed: 'bg-green-500/10 text-green-400',
    cancelled: 'bg-red-500/10 text-red-400',
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-white">Pedidos ({orders.length})</h2>
      </div>

      {error && <p role="alert" className="mb-4 text-sm text-red-400">{error}</p>}

      {viewing && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setViewing(null)}>
          <div className="bg-[#1e1e1e] rounded-xl border border-[#2d2d2d] w-full max-w-md max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-[#2d2d2d]">
              <h3 className="text-white font-semibold">Detalle del pedido</h3>
              <button onClick={() => setViewing(null)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-4 space-y-3">
              <p className="text-sm break-all"><span className="text-gray-400">Número de pedido:</span> <span className="text-white">{viewing.id}</span></p>
              {viewing.customer_name && <p className="text-sm"><span className="text-gray-400">Cliente:</span> <span className="text-white">{viewing.customer_name}</span></p>}
              {viewing.customer_phone && <p className="text-sm"><span className="text-gray-400">Teléfono:</span> <span className="text-white">{viewing.customer_phone}</span></p>}
              {viewing.customer_email && <p className="text-sm break-all"><span className="text-gray-400">Correo electrónico:</span> <span className="text-white">{viewing.customer_email}</span></p>}
              <p className="text-sm"><span className="text-gray-400">Fecha:</span> <span className="text-white">{new Date(viewing.created_at).toLocaleString('es')}</span></p>
              <div className="border-t border-[#2d2d2d] pt-3">
                <p className="text-gray-400 text-sm mb-2">Productos:</p>
                {viewing.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm py-1">
                    <span className="text-white">{item.product?.name || 'Producto'} x{item.quantity}</span>
                    <span className="text-gray-400">{formatPrice((item.product?.price || 0) * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between font-bold border-t border-[#2d2d2d] pt-3">
                <span className="text-white">Total:</span>
                <span className="text-red-500">{formatPrice(viewing.total)}</span>
              </div>
              {viewing.notes && <p className="text-sm text-gray-400">Notas: {viewing.notes}</p>}
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-14 bg-[#1e1e1e] rounded-lg animate-pulse" />)}</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16">
          <ShoppingBag className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No hay pedidos registrados</p>
        </div>
      ) : (
        <div className="space-y-2">
          {orders.map(order => (
            <div key={order.id} className="flex items-center justify-between p-4 bg-[#1e1e1e] rounded-lg border border-[#2d2d2d]">
              <div>
                <p className="text-white text-sm font-medium">{order.customer_name || 'Cliente anónimo'}</p>
                <p className="text-gray-500 text-xs">{new Date(order.created_at).toLocaleString('es')} · {order.items.length} producto(s)</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-white font-bold text-sm">{formatPrice(order.total)}</span>
                <select
                  value={order.status}
                  disabled={saving}
                  aria-label="Estado del pedido"
                  onChange={e => updateStatus(order.id, e.target.value)}
                  className={`px-2 py-1 rounded text-xs font-medium border-0 cursor-pointer ${statusColors[order.status] || statusColors.pending}`}
                >
                  <option value="pending">Pendiente</option>
                  <option value="confirmed">Confirmado</option>
                  <option value="completed">Completado</option>
                  <option value="cancelled">Cancelado</option>
                </select>
                <button onClick={() => setViewing(order)} className="p-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded transition-all">
                  <Eye className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
