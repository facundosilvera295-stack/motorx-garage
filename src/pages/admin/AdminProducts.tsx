import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Save, X, ImageIcon } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { formatPrice } from '../../lib/format'
import { catalogSlug } from '../../lib/admin'
import { productFallbackImage } from '../../lib/catalogImages'
import CatalogImage from '../../components/CatalogImage'
import type { Product, Category } from '../../types'

const IMAGE_EXTENSIONS = new Map([
  ['image/jpeg', 'jpg'], ['image/png', 'png'], ['image/webp', 'webp'],
])

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Partial<Product> | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [selectedImage, setSelectedImage] = useState<{ file: File; preview: string } | null>(null)

  useEffect(() => {
    return () => { if (selectedImage) URL.revokeObjectURL(selectedImage.preview) }
  }, [selectedImage])

  useEffect(() => { fetch() }, [])

  async function fetch() {
    setLoading(true)
    setError('')
    const [{ data: prods, error: productsError }, { data: cats, error: categoriesError }] = await Promise.all([
      supabase.from('products').select('*, category:categories(*)').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('sort_order'),
    ])
    if (productsError || categoriesError) setError('No se pudo cargar el catálogo completo. Volvé a intentar.')
    if (prods) setProducts(prods as Product[])
    if (cats) setCategories(cats)
    setLoading(false)
  }

  function startNew() {
    setFormError('')
    setSelectedImage(null)
    setEditing({
      name: '', slug: '', description: '', price: 0, original_price: null,
      image_url: '', category_id: categories[0]?.id || '', stock: 0,
      is_available: true, is_offer: false, offer_label: '',
    })
  }

  function startEdit(p: Product) {
    setFormError('')
    setSelectedImage(null)
    setEditing({ ...p })
  }

  function closeEditor() {
    if (saving) return
    setEditing(null)
    setSelectedImage(null)
  }

  async function handleSave() {
    if (!editing || saving) return
    const name = editing.name?.trim()
    const slug = editing.slug || catalogSlug(name || '')
    const price = Number(editing.price)
    const stock = Number(editing.stock)
    const originalPrice = editing.original_price ?? null

    if (!name || !slug) {
      setFormError('Ingresá un nombre de producto con letras o números.')
      return
    }
    if (!Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0 ||
        (originalPrice !== null && (!Number.isFinite(originalPrice) || originalPrice < 0))) {
      setFormError('El precio debe ser positivo o cero y el stock debe ser un número entero desde cero.')
      return
    }

    let imageUrl = editing.image_url?.trim() || null
    if (imageUrl && !/^https:\/\/[^\s]+$/i.test(imageUrl) && !/^\/images\/[a-z0-9._-]+$/i.test(imageUrl)) {
      setFormError('Usá una URL HTTPS o seleccioná un archivo de imagen.')
      return
    }

    setFormError('')
    setSaving(true)
    try {
      if (selectedImage) {
        const { file } = selectedImage
        const path = 'products/' + crypto.randomUUID() + '.' + IMAGE_EXTENSIONS.get(file.type)
        const images = supabase.storage.from('motorx-images')
        const { error: uploadError } = await images.upload(path, file, { contentType: file.type })
        if (uploadError) {
          setFormError('No se pudo subir la imagen. Revisá el permiso de acceso y volvé a intentar.')
          return
        }
        imageUrl = images.getPublicUrl(path).data.publicUrl
        setEditing({ ...editing, image_url: imageUrl })
        setSelectedImage(null)
      }

      const payload = {
        name, slug, price, stock,
        description: editing.description?.trim() || null,
        original_price: originalPrice,
        image_url: imageUrl,
        category_id: editing.category_id || null,
        is_available: editing.is_available ?? true,
        is_offer: editing.is_offer ?? false,
        offer_label: editing.offer_label?.trim() || null,
      }
      const query = editing.id
        ? supabase.from('products').update(payload).eq('id', editing.id)
        : supabase.from('products').insert(payload)
      const { error: saveError } = await query.select('id').single()
      if (saveError) {
        setFormError(saveError.code === '23505'
          ? 'Ya existe un producto con ese nombre.'
          : 'No se pudo guardar el producto. Revisá los datos y volvé a intentar.')
        return
      }

      setEditing(null)
      void fetch()
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar este producto?')) return
    const { error: deleteError } = await supabase.from('products').delete().eq('id', id).select('id').single()
    if (deleteError) {
      setError('No se pudo eliminar el producto.')
      return
    }
    void fetch()
  }

  function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!IMAGE_EXTENSIONS.has(file.type) || file.size > 5 * 1024 * 1024 || !file.size) {
      setFormError('Seleccioná una imagen JPG, PNG o WebP de hasta 5 MB.')
      return
    }
    setFormError('')
    setSelectedImage({ file, preview: URL.createObjectURL(file) })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white">Productos ({products.length})</h2>
        <button onClick={startNew} className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-all">
          <Plus className="w-4 h-4" /> Agregar
        </button>
      </div>

      {error && <p role="alert" className="mb-4 text-sm text-red-400">{error}</p>}

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={closeEditor}>
          <div className="bg-[#1e1e1e] rounded-xl border border-[#2d2d2d] w-full max-w-lg max-h-[90vh] overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="product-editor-title" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-[#2d2d2d]">
              <h3 id="product-editor-title" className="text-white font-semibold">{editing.id ? 'Editar' : 'Nuevo'} Producto</h3>
              <button onClick={closeEditor} disabled={saving} aria-label="Cerrar editor" className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <fieldset disabled={saving} className="p-4 space-y-4">
              {formError && <p role="alert" className="text-sm text-red-400">{formError}</p>}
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
                <input value={editing.image_url || ''} onChange={e => { setSelectedImage(null); setEditing({ ...editing, image_url: e.target.value }) }}
                  className="w-full px-3 py-2 bg-[#141414] border border-[#2d2d2d] rounded-lg text-white text-sm focus:outline-none focus:border-red-500/50"
                  placeholder="https://..." />
                <div className="mt-2 flex items-center gap-3">
                  <label className="flex items-center gap-2 px-3 py-1.5 bg-[#2d2d2d] hover:bg-[#3d3d3d] rounded-lg cursor-pointer text-sm text-gray-300 transition-colors">
                    <ImageIcon className="w-4 h-4" />
                    Elegir imagen
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageSelect} className="sr-only" />
                  </label>
                  <div className="w-12 h-12 rounded overflow-hidden bg-[#141414]">
                    <CatalogImage src={selectedImage?.preview || editing.image_url} fallbackSrc={productFallbackImage(editing.slug || '')}
                      alt="Vista previa de la imagen" className="w-full h-full object-contain" />
                  </div>
                  {selectedImage && <span className="truncate text-xs text-gray-400">{selectedImage.file.name}</span>}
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
            </fieldset>
            <div className="flex justify-end gap-2 p-4 border-t border-[#2d2d2d]">
              <button onClick={closeEditor} disabled={saving} className="px-4 py-2 text-gray-400 hover:text-white text-sm transition-colors">Cancelar</button>
              <button onClick={handleSave} disabled={saving || !editing.name?.trim()}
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
                        <CatalogImage src={p.image_url} fallbackSrc={productFallbackImage(p.slug)} alt="" className="w-full h-full object-contain" />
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
                      <button onClick={() => startEdit(p)} aria-label={'Editar ' + p.name} className="p-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded transition-all">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(p.id)} aria-label={'Eliminar ' + p.name} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-500/5 rounded transition-all">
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
