import { useEffect, useState } from 'react'
import { Save, Check } from 'lucide-react'
import { supabase } from '../../lib/supabase'

const CONFIG_FIELDS = [
  { key: 'whatsapp_number', label: 'Número de WhatsApp', placeholder: '+595981123456' },
  { key: 'phone', label: 'Teléfono de contacto', placeholder: '+595981123456' },
  { key: 'address', label: 'Dirección del taller', placeholder: 'Av. Principal 123, Ciudad' },
  { key: 'schedule', label: 'Horarios de atención', placeholder: 'Lunes a Viernes: 8:00 - 18:00' },
  { key: 'email', label: 'Email de contacto', placeholder: 'contacto@motorxgarage.com' },
  { key: 'hero_title', label: 'Título principal (Hero)', placeholder: 'MOTORX GARAGE' },
  { key: 'hero_subtitle', label: 'Subtítulo', placeholder: 'Tu taller de confianza' },
  { key: 'hero_description', label: 'Descripción principal', placeholder: 'Repuestos de calidad...' },
]

export default function AdminSettings() {
  const [config, setConfig] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    supabase.from('site_config').select('key, value').then(({ data }) => {
      if (data) {
        const map: Record<string, string> = {}
        data.forEach((row: { key: string; value: string }) => { map[row.key] = row.value })
        setConfig(map)
      }
      setLoading(false)
    })
  }, [])

  async function handleSave() {
    setSaving(true)
    for (const field of CONFIG_FIELDS) {
      const value = config[field.key]
      if (value !== undefined) {
        const { data: existing } = await supabase.from('site_config').select('id').eq('key', field.key).single()
        if (existing) {
          await supabase.from('site_config').update({ value }).eq('key', field.key)
        } else {
          await supabase.from('site_config').insert({ key: field.key, value })
        }
      }
    }
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (loading) {
    return <div className="space-y-4">{[...Array(6)].map((_, i) => <div key={i} className="h-16 bg-[#1e1e1e] rounded-lg animate-pulse" />)}</div>
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-white">Configuración del Sitio</h2>
        <p className="text-gray-400 text-sm mt-1">Modifica la información de contacto y los textos principales</p>
      </div>

      <div className="space-y-4 max-w-xl">
        {CONFIG_FIELDS.map(field => (
          <div key={field.key}>
            <label className="block text-sm text-gray-400 mb-1.5">{field.label}</label>
            {field.key === 'hero_description' ? (
              <textarea
                value={config[field.key] || ''}
                onChange={e => setConfig({ ...config, [field.key]: e.target.value })}
                placeholder={field.placeholder}
                rows={3}
                className="w-full px-3 py-2 bg-[#141414] border border-[#2d2d2d] rounded-lg text-white text-sm focus:outline-none focus:border-red-500/50 resize-none"
              />
            ) : (
              <input
                value={config[field.key] || ''}
                onChange={e => setConfig({ ...config, [field.key]: e.target.value })}
                placeholder={field.placeholder}
                className="w-full px-3 py-2 bg-[#141414] border border-[#2d2d2d] rounded-lg text-white text-sm focus:outline-none focus:border-red-500/50"
              />
            )}
          </div>
        ))}

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 bg-red-500 hover:bg-red-600 disabled:bg-gray-700 text-white font-medium rounded-lg transition-all"
        >
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saving ? 'Guardando...' : saved ? 'Guardado' : 'Guardar cambios'}
        </button>
      </div>
    </div>
  )
}
