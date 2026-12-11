import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Save, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Category } from '../../types'

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Partial<Category> | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetch() }, [])

  async function fetch() {
    setLoading(true)
    const { data } = await supabase.from('categories').select('*').order('sort_order')
    if (data) setCategories(data)
    setLoading(false)
  }

  function startNew() {
    setEditing({ name: '', slug: '', description: '', sort_order: categories.length + 1 })
  }

  async function handleSave() {
    if (!editing?.name) return
    setSaving(true)

    const slug = editing.slug || editing.name!.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
    const payload = {
      name: editing.name,
      slug,
      description: editing.description || null,
      image_url: editing.image_url || null,
      sort_order: editing.sort_order ?? 0,
    }

    if (editing.id) {
      await supabase.from('categories').update(payload).eq('id', editing.id)
    } else {
      await supabase.from('categories').insert(payload)
    }

    setEditing(null)
    setSaving(false)
    fetch()
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar esta categoría? Los productos de esta categoría quedarán sin categoría.')) return
    await supabase.from('categories').delete().eq('id', id)
    fetch()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white">Categorías ({categories.length})</h2>
        <button onClick={startNew} className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-all">
          <Plus className="w-4 h-4" /> Agregar
        </button>
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <div className="bg-[#1e1e1e] rounded-xl border border-[#2d2d2d] w-full max-w-md" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-[#2d2d2d]">
              <h3 className="text-white font-semibold">{editing.id ? 'Editar' : 'Nueva'} Categoría</h3>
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
                <textarea value={editing.description || ''} onChange={e => setEditing({ ...editing, description: e.target.value })} rows={2}
                  className="w-full px-3 py-2 bg-[#141414] border border-[#2d2d2d] rounded-lg text-white text-sm focus:outline-none focus:border-red-500/50 resize-none" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Orden</label>
                <input type="number" value={editing.sort_order || 0} onChange={e => setEditing({ ...editing, sort_order: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-[#141414] border border-[#2d2d2d] rounded-lg text-white text-sm focus:outline-none focus:border-red-500/50" />
              </div>
            </div>
            <div className="flex justify-end gap-2 p-4 border-t border-[#2d2d2d]">
              <button onClick={() => setEditing(null)} className="px-4 py-2 text-gray-400 hover:text-white text-sm">Cancelar</button>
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
                <button onClick={() => setEditing({ ...cat })} className="p-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded transition-all">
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
