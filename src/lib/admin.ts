import type { User } from '@supabase/supabase-js'

export function isMotorxAdmin(user?: User | null) {
  return user?.app_metadata.motorx_admin === true
}

export function catalogSlug(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}
