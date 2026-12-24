// Endereço e chave PÚBLICA do Supabase. Podem ficar no site sem problema:
// quem protege os dados são as regras do banco (RLS), não o segredo desta chave.
// NUNCA coloque aqui a "secret key" nem a "service_role".
export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://silmxuebkjyhgeibhnmu.supabase.co'

export const SUPABASE_CHAVE =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable__FP5kUJqd4sT9sXmLBBQWQ_1s0cy3mp'
