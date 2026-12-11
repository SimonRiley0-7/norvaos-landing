import { createClient } from '@supabase/supabase-js'

const supabaseUrl =
  (typeof __NORVA_SUPABASE_URL__ !== 'undefined' && __NORVA_SUPABASE_URL__) ||
  import.meta.env.VITE_SUPABASE_URL ||
  ''

const supabaseAnonKey =
  (typeof __NORVA_SUPABASE_ANON_KEY__ !== 'undefined' && __NORVA_SUPABASE_ANON_KEY__) ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  ''

export const isSupabaseAuthReady = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase = isSupabaseAuthReady
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null
