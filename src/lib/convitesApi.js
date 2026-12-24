import { supabase } from './supabase.js'
import { SUPABASE_URL, SUPABASE_CHAVE } from './config.js'

// Fala com a função "convites" do Supabase (só o administrador consegue usar).
export async function chamarConvites(corpo) {
  const { data } = await supabase.auth.getSession()
  const token = data?.session?.access_token
  if (!token) return { erro: 'sem_login' }
  try {
    const resp = await fetch(`${SUPABASE_URL}/functions/v1/convites`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_CHAVE,
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(corpo),
    })
    const json = await resp.json().catch(() => ({}))
    if (!resp.ok) return { erro: json.erro || 'falha', detalhe: json.detalhe || '' }
    return json
  } catch {
    return { erro: 'rede' }
  }
}

// Lista as pessoas e se já entraram com o link
export async function listarPessoas() {
  const [p, c] = await Promise.all([
    supabase.from('perfis').select('id, nome, papel, ativo, criado_em').order('criado_em'),
    supabase.from('convites').select('user_id, ultimo_acesso, revogado, criado_em'),
  ])
  if (p.error || c.error) return null
  return p.data.map((x) => {
    const vigente = c.data
      .filter((v) => v.user_id === x.id && !v.revogado)
      .sort((a, b) => b.criado_em.localeCompare(a.criado_em))[0]
    return { ...x, entrou: vigente?.ultimo_acesso || null, temLink: !!vigente }
  })
}

export function mensagemWhatsApp(nome, link) {
  const texto =
    `Oi, ${nome}! 💛\n` +
    `Este é o seu link pessoal para o nosso álbum de família, o "Nossa História". ` +
    `Toque nele para entrar (não precisa de senha):\n\n${link}\n\n` +
    `Este link é só seu, não envie para outras pessoas.`
  return 'https://wa.me/?text=' + encodeURIComponent(texto)
}
