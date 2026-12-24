import { createClient } from '@supabase/supabase-js'
import { SUPABASE_URL, SUPABASE_CHAVE } from './config.js'

// O login fica guardado neste aparelho (por meses), então a família não precisa entrar de novo.
export const supabase = createClient(SUPABASE_URL, SUPABASE_CHAVE, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false, // o nosso link usa "#convite=...", não é o do Supabase
    storageKey: 'nh_sessao',
  },
})
