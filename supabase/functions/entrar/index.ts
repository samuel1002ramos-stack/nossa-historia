// NOSSA HISTÓRIA · Função "entrar"
import { createClient } from 'npm:@supabase/supabase-js@2'

const ORIGENS_PERMITIDAS = [
  'https://samuel1002ramos-stack.github.io',
  'http://localhost:5173',
]

function chave(plural: string, singulares: string[]): string {
  try {
    const j = JSON.parse(Deno.env.get(plural) ?? '')
    if (j && j.default) return j.default as string
  } catch (_e) { /* tenta o formato antigo */ }
  for (const nome of singulares) {
    const v = Deno.env.get(nome)
    if (v) return v
  }
  throw new Error('Chave do Supabase não encontrada')
}

const URL_SUPABASE = Deno.env.get('SUPABASE_URL')!
const CHAVE_SECRETA = chave('SUPABASE_SECRET_KEYS', ['SUPABASE_SERVICE_ROLE_KEY'])
const CHAVE_PUBLICA = chave('SUPABASE_PUBLISHABLE_KEYS', ['SUPABASE_ANON_KEY'])

const enc = new TextEncoder()
const hex = (b: ArrayBuffer) =>
  [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('')
const sha256 = async (t: string) => hex(await crypto.subtle.digest('SHA-256', enc.encode(t)))
async function hmac(segredo: string, msg: string) {
  const k = await crypto.subtle.importKey(
    'raw', enc.encode(segredo), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'],
  )
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(msg)))
}

function cors(req: Request) {
  const o = req.headers.get('origin') ?? ''
  return {
    'Access-Control-Allow-Origin': ORIGENS_PERMITIDAS.includes(o) ? o : ORIGENS_PERMITIDAS[0],
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  }
}
const resposta = (status: number, corpo: unknown, h: Record<string, string>) =>
  new Response(JSON.stringify(corpo), {
    status, headers: { ...h, 'Content-Type': 'application/json' },
  })

const semSessao = { auth: { persistSession: false, autoRefreshToken: false } }

Deno.serve(async (req: Request) => {
  const h = cors(req)
  if (req.method === 'OPTIONS') return new Response('ok', { headers: h })
  if (req.method !== 'POST') return resposta(405, { erro: 'metodo' }, h)

  try {
    const { codigo } = await req.json()
    if (typeof codigo !== 'string' || !/^[a-f0-9]{64}$/.test(codigo)) {
      return resposta(401, { erro: 'link_invalido' }, h)
    }

    const admin = createClient(URL_SUPABASE, CHAVE_SECRETA, semSessao)

    const { data: convite } = await admin
      .from('convites').select('id, user_id, revogado')
      .eq('token_hash', await sha256(codigo)).maybeSingle()
    if (!convite || convite.revogado) return resposta(401, { erro: 'link_invalido' }, h)

    const { data: perfil } = await admin
      .from('perfis').select('nome, papel, ativo')
      .eq('id', convite.user_id).maybeSingle()
    if (!perfil) return resposta(401, { erro: 'link_invalido' }, h)
    if (!perfil.ativo) return resposta(403, { erro: 'bloqueado' }, h)

    const { data: u, error: eu } = await admin.auth.admin.getUserById(convite.user_id)
    if (eu || !u?.user?.email) return resposta(500, { erro: 'usuario' }, h)
    const email = u.user.email
    const senha = await hmac(CHAVE_SECRETA, email)

    const cliente = createClient(URL_SUPABASE, CHAVE_PUBLICA, semSessao)
    let { data, error } = await cliente.auth.signInWithPassword({ email, password: senha })
    if (error) {
      const { error: e2 } = await admin.auth.admin.updateUserById(convite.user_id, { password: senha })
      if (e2) return resposta(500, { erro: 'senha' }, h)
      ;({ data, error } = await cliente.auth.signInWithPassword({ email, password: senha }))
    }
    if (error || !data?.session) return resposta(500, { erro: 'sessao' }, h)

    await admin.from('convites')
      .update({ ultimo_acesso: new Date().toISOString() }).eq('id', convite.id)

    return resposta(200, {
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      nome: perfil.nome,
      papel: perfil.papel,
    }, h)
  } catch (e) {
    console.error(e)
    return resposta(500, { erro: 'falha' }, h)
  }
})