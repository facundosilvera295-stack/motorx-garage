import { useEffect, useState } from 'react'
import { Pencil, Tag } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { formatPrice } from '../../lib/format'
import CatalogImage from '../../components/CatalogImage'
import { productFallbackImage } from '../../lib/catalogImages'
import type { Product } from '../../types'

export default function AdminOffers() {
  const [products, setProducts] = useState<Product[]>([])
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { fetch() }, [])

  async function fetch() {
    setLoading(true)
    const [{ data: offers, error: offersError }, { data: all, error: productsError }] = await Promise.all([
      supabase.from('products').select('*, category:categories(*)').eq('is_offer', true).order('created_at', { ascending: false }),
      supabase.from('products').select('id, name, price, is_offer').eq('is_offer', false),
    ])
    if (offersError || productsError) setError('No se pudieron cargar las ofertas.')
    if (offers) setProducts(offers as Product[])
    if (all) setAllProducts(all as Product[])
    setLoading(false)
  }

  async function saveOffer(id: string, update: Pick<Partial<Product>, 'is_offer' | 'offer_label'>) {
    if (saving) return
    setSaving(true)
    setError('')
    const { error: saveError } = await supabase.from('products').update(update).eq('id', id).select('id').single()
    if (saveError) {
      setError('No se pudo actualizar la oferta.')
    } else {
      await fetch()
    }
    setSaving(false)
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-white mb-1">Gestión de Ofertas</h2>
        <p className="text-gray-400 text-sm">Marca productos como oferta y personaliza las etiquetas</p>
      </div>

      {error && <p role="alert" className="mb-4 text-sm text-red-400">{error}</p>}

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
                    <CatalogImage src={p.image_url} fallbackSrc={productFallbackImage(p.slug)} alt="" className="w-full h-full object-contain" />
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
                  <form className="flex items-center gap-2" onSubmit={e => {
                    e.preventDefault()
                    const label = String(new FormData(e.currentTarget).get('label') || '').trim()
                    if (label !== (p.offer_label || '')) void saveOffer(p.id, { offer_label: label || null })
                  }}>
                    <input name="label" defaultValue={p.offer_label || ''} disabled={saving}
                      aria-label={'Etiqueta de ' + p.name} placeholder="Etiqueta"
                      className="w-24 px-2 py-1 bg-[#141414] border border-[#2d2d2d] rounded text-white text-xs focus:outline-none focus:border-red-500/50"
                    />
                    <button disabled={saving} className="text-xs text-gray-300 hover:text-white">Guardar</button>
                  </form>
                  <button disabled={saving} onClick={() => saveOffer(p.id, { is_offer: false, offer_label: null })} className="px-3 py-1 text-xs bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded transition-all">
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
                <button disabled={saving} onClick={() => saveOffer(p.id, { is_offer: true, offer_label: 'OFERTA' })} className="px-3 py-1 text-xs bg-green-500/10 text-green-400 hover:bg-green-500/20 rounded transition-all">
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
