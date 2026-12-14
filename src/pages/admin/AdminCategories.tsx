import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Save, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { catalogSlug } from '../../lib/admin'
import type { Category } from '../../types'

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Partial<Category> | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')

  useEffect(() => { fetch() }, [])

  async function fetch() {
    setLoading(true)
    setError('')
    const { data, error: loadError } = await supabase.from('categories').select('*').order('sort_order')
    if (loadError) setError('No se pudieron cargar las categorías.')
    if (data) setCategories(data)
    setLoading(false)
  }

  function startNew() {
    setFormError('')
    setEditing({ name: '', slug: '', description: '', sort_order: categories.length + 1 })
  }

  async function handleSave() {
    const name = editing?.name?.trim()
    const slug = editing?.slug || catalogSlug(name || '')
    if (!editing || saving) return
    if (!name || !slug) {
      setFormError('Ingresá un nombre de categoría con letras o números.')
      return
    }
    setFormError('')
    setSaving(true)
    const payload = {
      name, slug,
      description: editing.description?.trim() || null,
      image_url: editing.image_url || null,
      sort_order: editing.sort_order ?? 0,
    }
    const query = editing.id
      ? supabase.from('categories').update(payload).eq('id', editing.id)
      : supabase.from('categories').insert(payload)
    const { error: saveError } = await query.select('id').single()
    setSaving(false)
    if (saveError) {
      setFormError(saveError.code === '23505' ? 'Ya existe una categoría con ese nombre.' : 'No se pudo guardar la categoría.')
      return
    }
    setEditing(null)
    void fetch()
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar esta categoría? Los productos de esta categoría quedarán sin categoría.')) return
    const { error: deleteError } = await supabase.from('categories').delete().eq('id', id).select('id').single()
    if (deleteError) {
      setError('No se pudo eliminar la categoría.')
      return
    }
    void fetch()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white">Categorías ({categories.length})</h2>
        <button onClick={startNew} className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-all">
          <Plus className="w-4 h-4" /> Agregar
        </button>
      </div>

      {error && <p role="alert" className="mb-4 text-sm text-red-400">{error}</p>}

      {editing && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => { if (!saving) setEditing(null) }}>
          <div className="bg-[#1e1e1e] rounded-xl border border-[#2d2d2d] w-full max-w-md" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-[#2d2d2d]">
              <h3 className="text-white font-semibold">{editing.id ? 'Editar' : 'Nueva'} Categoría</h3>
              <button onClick={() => { if (!saving) setEditing(null) }} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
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
                <textarea value={editing.description || ''} onChange={e => setEditing({ ...editing, description: e.target.value })} rows={2}
                  className="w-full px-3 py-2 bg-[#141414] border border-[#2d2d2d] rounded-lg text-white text-sm focus:outline-none focus:border-red-500/50 resize-none" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Orden</label>
                <input type="number" value={editing.sort_order || 0} onChange={e => setEditing({ ...editing, sort_order: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-[#141414] border border-[#2d2d2d] rounded-lg text-white text-sm focus:outline-none focus:border-red-500/50" />
              </div>
            </fieldset>
            <div className="flex justify-end gap-2 p-4 border-t border-[#2d2d2d]">
              <button onClick={() => { if (!saving) setEditing(null) }} className="px-4 py-2 text-gray-400 hover:text-white text-sm">Cancelar</button>
              <button onClick={handleSave} disabled={saving || !editing.name}
                className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 disabled:bg-gray-700 text-white text-sm font-medium rounded-lg transition-all">
                <Save className="w-4 h-4" /> {saving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-14 bg-[#1e1e1e] rounded-lg animate-pulse" />)}</div>
      ) : (
        <div className="space-y-2">
          {categories.map(cat => (
            <div key={cat.id} className="flex items-center justify-between p-4 bg-[#1e1e1e] rounded-lg border border-[#2d2d2d]">
              <div>
                <p className="text-white font-medium">{cat.name}</p>
                {cat.description && <p className="text-gray-500 text-xs mt-0.5">{cat.description}</p>}
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => { setFormError(''); setEditing({ ...cat }) }} className="p-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded transition-all">
                  <Pencil className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(cat.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-500/5 rounded transition-all">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          {categories.length === 0 && <p className="text-center text-gray-500 py-10">No hay categorías.</p>}
        </div>
      )}
    </div>
  )
}
