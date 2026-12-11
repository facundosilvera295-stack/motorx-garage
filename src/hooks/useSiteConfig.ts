import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export function useSiteConfig() {
  const [config, setConfig] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchConfig()
  }, [])

  async function fetchConfig() {
    const { data } = await supabase.from('site_config').select('key, value')
    if (data) {
      const map: Record<string, string> = {}
      data.forEach((row: { key: string; value: string }) => {
        map[row.key] = row.value
      })
      setConfig(map)
    }
    setLoading(false)
  }

  return { config, loading, refetch: fetchConfig }
}
