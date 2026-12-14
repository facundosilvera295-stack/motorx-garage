import { supabase } from './supabase'

export function activeOffersQuery() {
  return supabase.from('products')
    .select('*, category:categories(*)')
    .eq('is_offer', true)
    .eq('is_available', true)
    .order('created_at', { ascending: false })
}
