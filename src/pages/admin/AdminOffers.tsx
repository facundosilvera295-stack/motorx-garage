import { useEffect, useState } from 'react'
import { Pencil, Tag } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { formatPrice } from '../../lib/format'
import type { Product } from '../../types'

export default function AdminOffers() {
  const [products, setProducts] = useState<Product[]>([])
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetch() }, [])

  async function fetch() {
    setLoading(true)
    const [{ data: offers }, { data: all }] = await Promise.all([
      supabase.from('products').select('*, category:categories(*)').eq('is_offer', true).order('created_at', { ascending: false }),
      supabase.from('products').select('id, name, price, is_offer').eq('is_offer', false),
    ])
    if (offers) setProducts(offers as Product[])
    if (all) setAllProducts(all as Product[])
    setLoading(false)
  }

  async function toggleOffer(id: string, isOffer: boolean, label?: string) {
    await supabase.from('products').update({
      is_offer: isOffer,
      offer_label: isOffer ? (label || 'OFERTA') : null,
    }).eq('id', id)
    fetch()
  }

  async function updateLabel(id: string, label: string) {
    await supabase.from('products').update({ offer_label: label }).eq('id', id)
    fetch()
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-white mb-1">Gestión de Ofertas</h2>
        <p className="text-gray-400 text-sm">Marca productos como oferta y personaliza las etiquetas</p>
      </div>

      <div className="mb-8">
        <h3 className="text-white font-medium mb-3 flex items-center gap-2">
          <Tag className="w-4 h-4 text-red-500" /> Productos en oferta ({products.length})
        </h3>
        {loading ? (
          <div className="space-y-2">{[...Array(3)].map((_, i) => <div key={i} className="h-14 bg-[#1e1e1e] rounded-lg animate-pulse" />)}</div>
        ) : products.length === 0 ? (
          <p className="text-gray-500 text-sm p-4 bg-[#1e1e1e] rounded-lg border border-[#2d2d2d]">No hay productos en oferta</p>
        ) : (
          <div className="space-y-2">
            {products.map(p => (
              <div key={p.id} className="flex items-center justify-between p-4 bg-[#1e1e1e] rounded-lg border border-red-500/20">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-[#2d2d2d] overflow-hidden shrink-0">
                    {p.image_url && <img src={p.image_url} alt="" className="w-full h-full object-cover" />}
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">{p.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-red-500 text-sm font-bold">{formatPrice(p.price)}</span>
                      {p.original_price && <span className="text-gray-500 text-xs line-through">{formatPrice(p.original_price)}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    value={p.offer_label || ''}
                    onChange={e => updateLabel(p.id, e.target.value)}
                    placeholder="Etiqueta"
                    className="w-24 px-2 py-1 bg-[#141414] border border-[#2d2d2d] rounded text-white text-xs focus:outline-none focus:border-red-500/50"
                  />
                  <button onClick={() => toggleOffer(p.id, false)} className="px-3 py-1 text-xs bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded transition-all">
                    Quitar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h3 className="text-white font-medium mb-3 flex items-center gap-2">
          <Pencil className="w-4 h-4 text-gray-400" /> Otros productos
        </h3>
        {allProducts.length === 0 ? (
          <p className="text-gray-500 text-sm">Todos los productos están en oferta o no hay más productos</p>
        ) : (
          <div className="space-y-2">
            {allProducts.map(p => (
              <div key={p.id} className="flex items-center justify-between p-3 bg-[#1e1e1e] rounded-lg border border-[#2d2d2d]">
                <div>
                  <p className="text-white text-sm">{p.name}</p>
                  <p className="text-gray-400 text-xs">{formatPrice(p.price)}</p>
                </div>
                <button onClick={() => toggleOffer(p.id, true)} className="px-3 py-1 text-xs bg-green-500/10 text-green-400 hover:bg-green-500/20 rounded transition-all">
                  Marcar oferta
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
