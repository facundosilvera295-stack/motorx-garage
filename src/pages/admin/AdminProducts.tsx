import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Save, X, ImageIcon } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { formatPrice } from '../../lib/format'
import type { Product, Category } from '../../types'

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Partial<Product> | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetch() }, [])

  async function fetch() {
    setLoading(true)
    const [{ data: prods }, { data: cats }] = await Promise.all([
      supabase.from('products').select('*, category:categories(*)').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('sort_order'),
    ])
    if (prods) setProducts(prods as Product[])
    if (cats) setCategories(cats)
    setLoading(false)
  }

  function startNew() {
    setEditing({
      name: '', slug: '', description: '', price: 0, original_price: null,
      image_url: '', category_id: categories[0]?.id || '', stock: 0,
      is_available: true, is_offer: false, offer_label: '',
    })
  }

  function startEdit(p: Product) {
    setEditing({ ...p })
  }

  async function handleSave() {
    if (!editing?.name) return
    setSaving(true)

    const slug = editing.slug || editing.name!.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
    const payload = {
      name: editing.name,
      slug,
      description: editing.description || null,
      price: Number(editing.price) || 0,
      original_price: editing.original_price ? Number(editing.original_price) : null,
      image_url: editing.image_url || null,
      category_id: editing.category_id || null,
      stock: Number(editing.stock) || 0,
      is_available: editing.is_available ?? true,
      is_offer: editing.is_offer ?? false,
      offer_label: editing.offer_label || null,
    }

    if (editing.id) {
      await supabase.from('products').update(payload).eq('id', editing.id)
    } else {
      await supabase.from('products').insert(payload)
    }

    setEditing(null)
    setSaving(false)
    fetch()
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar este producto?')) return
    await supabase.from('products').delete().eq('id', id)
    fetch()
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !editing) return

    const ext = file.name.split('.').pop()
    const path = `products/${Date.now()}.${ext}`

    const { error } = await supabase.storage.from('motorx-images').upload(path, file, { upsert: true })
    if (error) {
      alert('Error al subir imagen. Verifica que el bucket "motorx-images" exista en Supabase Storage.')
      return
    }

    const { data: urlData } = supabase.storage.from('motorx-images').getPublicUrl(path)
    setEditing({ ...editing, image_url: urlData.publicUrl })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white">Productos ({products.length})</h2>
        <button onClick={startNew} className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-all">
          <Plus className="w-4 h-4" /> Agregar
        </button>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <div className="bg-[#1e1e1e] rounded-xl border border-[#2d2d2d] w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-[#2d2d2d]">
              <h3 className="text-white font-semibold">{editing.id ? 'Editar' : 'Nuevo'} Producto</h3>
              <button onClick={() => setEditing(null)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Nombre *</label>
                <input value={editing.name || ''} onChange={e => setEditing({ ...editing, name: e.target.value })}
                  className="w-full px-3 py-2 bg-[#141414] border border-[#2d2d2d] rounded-lg text-white text-sm focus:outline-none focus:border-red-500/50" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Descripción</label>
                <textarea value={editing.description || ''} onChange={e => setEditing({ ...editing, description: e.target.value })} rows={3}
                  className="w-full px-3 py-2 bg-[#141414] border border-[#2d2d2d] rounded-lg text-white text-sm focus:outline-none focus:border-red-500/50 resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Precio *</label>
                  <input type="number" value={editing.price || ''} onChange={e => setEditing({ ...editing, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-[#141414] border border-[#2d2d2d] rounded-lg text-white text-sm focus:outline-none focus:border-red-500/50" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Precio anterior</label>
                  <input type="number" value={editing.original_price || ''} onChange={e => setEditing({ ...editing, original_price: Number(e.target.value) || null })}
                    className="w-full px-3 py-2 bg-[#141414] border border-[#2d2d2d] rounded-lg text-white text-sm focus:outline-none focus:border-red-500/50" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Categoría</label>
                  <select value={editing.category_id || ''} onChange={e => setEditing({ ...editing, category_id: e.target.value })}
                    className="w-full px-3 py-2 bg-[#141414] border border-[#2d2d2d] rounded-lg text-white text-sm focus:outline-none focus:border-red-500/50">
                    <option value="">Sin categoría</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Stock</label>
                  <input type="number" value={editing.stock || 0} onChange={e => setEditing({ ...editing, stock: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-[#141414] border border-[#2d2d2d] rounded-lg text-white text-sm focus:outline-none focus:border-red-500/50" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">URL de imagen</label>
                <input value={editing.image_url || ''} onChange={e => setEditing({ ...editing, image_url: e.target.value })}
                  className="w-full px-3 py-2 bg-[#141414] border border-[#2d2d2d] rounded-lg text-white text-sm focus:outline-none focus:border-red-500/50"
                  placeholder="https://..." />
                <div className="mt-2 flex items-center gap-3">
                  <label className="flex items-center gap-2 px-3 py-1.5 bg-[#2d2d2d] hover:bg-[#3d3d3d] rounded-lg cursor-pointer text-sm text-gray-300 transition-colors">
                    <ImageIcon className="w-4 h-4" />
                    Subir imagen
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                  {editing.image_url && (
                    <img src={editing.image_url} alt="" className="w-10 h-10 rounded object-cover" />
                  )}
                </div>
              </div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                  <input type="checkbox" checked={editing.is_available ?? true} onChange={e => setEditing({ ...editing, is_available: e.target.checked })}
                    className="accent-red-500" />
                  Disponible
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                  <input type="checkbox" checked={editing.is_offer ?? false} onChange={e => setEditing({ ...editing, is_offer: e.target.checked })}
                    className="accent-red-500" />
                  En oferta
                </label>
              </div>
              {editing.is_offer && (
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Etiqueta de oferta</label>
                  <input value={editing.offer_label || ''} onChange={e => setEditing({ ...editing, offer_label: e.target.value })}
                    className="w-full px-3 py-2 bg-[#141414] border border-[#2d2d2d] rounded-lg text-white text-sm focus:outline-none focus:border-red-500/50"
                    placeholder="20% OFF" />
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 p-4 border-t border-[#2d2d2d]">
              <button onClick={() => setEditing(null)} className="px-4 py-2 text-gray-400 hover:text-white text-sm transition-colors">Cancelar</button>
              <button onClick={handleSave} disabled={saving || !editing.name}
                className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 disabled:bg-gray-700 text-white text-sm font-medium rounded-lg transition-all">
                <Save className="w-4 h-4" /> {saving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-[#1e1e1e] rounded-lg animate-pulse" />)}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-[#2d2d2d]">
                <th className="pb-3 font-medium">Producto</th>
                <th className="pb-3 font-medium">Categoría</th>
                <th className="pb-3 font-medium">Precio</th>
                <th className="pb-3 font-medium">Stock</th>
                <th className="pb-3 font-medium">Estado</th>
                <th className="pb-3 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2d2d2d]">
              {products.map(p => (
                <tr key={p.id} className="hover:bg-white/[0.02]">
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded bg-[#2d2d2d] overflow-hidden shrink-0">
                        {p.image_url && <img src={p.image_url} alt="" className="w-full h-full object-cover" />}
                      </div>
                      <div>
                        <p className="text-white font-medium truncate max-w-[200px]">{p.name}</p>
                        {p.is_offer && <span className="text-xs text-red-400">{p.offer_label || 'OFERTA'}</span>}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 text-gray-400">{p.category?.name || '-'}</td>
                  <td className="py-3">
                    <span className="text-white">{formatPrice(p.price)}</span>
                    {p.original_price && <span className="text-gray-500 text-xs ml-1 line-through">{formatPrice(p.original_price)}</span>}
                  </td>
                  <td className="py-3 text-gray-400">{p.stock}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${p.is_available ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                      {p.is_available ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => startEdit(p)} className="p-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded transition-all">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(p.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-500/5 rounded transition-all">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {products.length === 0 && (
            <p className="text-center text-gray-500 py-10">No hay productos. Agrega el primero.</p>
          )}
        </div>
      )}
    </div>
  )
}
