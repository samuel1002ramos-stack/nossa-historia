// NOSSA HISTÓRIA · Função "convites" (SÓ PARA O ADMINISTRADOR)
import { createClient } from 'npm:@supabase/supabase-js@2'

const SITE = 'https://samuel1002ramos-stack.github.io/nossa-historia/'
const DOMINIO_EMAIL = 'membros.nossa-historia.invalid'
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

const enc = new TextEncoder()
const hex = (b: ArrayBuffer | Uint8Array) =>
  [...new Uint8Array(b as ArrayBuffer)].map((x) => x.toString(16).padStart(2, '0')).join('')
const sha256 = async (t: string) => hex(await crypto.subtle.digest('SHA-256', enc.encode(t)))
async function hmac(segredo: string, msg: string) {
  const k = await crypto.subtle.importKey(
    'raw', enc.encode(segredo), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'],
  )
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(msg)))
}
const aleatorio = (bytes: number) => hex(crypto.getRandomValues(new Uint8Array(bytes)))
const ehUuid = (s: unknown) =>
  typeof s === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)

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
    const admin = createClient(URL_SUPABASE, CHAVE_SECRETA, semSessao)

    const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '')
    if (!jwt) return resposta(401, { erro: 'sem_login' }, h)
    const { data: quem, error: eq } = await admin.auth.getUser(jwt)
    if (eq || !quem?.user) return resposta(401, { erro: 'sem_login' }, h)
    const { data: eu } = await admin
      .from('perfis').select('papel, ativo').eq('id', quem.user.id).maybeSingle()
    if (!eu || !eu.ativo || eu.papel !== 'admin') return resposta(403, { erro: 'so_admin' }, h)

    const corpo = await req.json()

    async function novoCodigo(userId: string) {
      const codigo = aleatorio(32)
      await admin.from('convites').update({ revogado: true }).eq('user_id', userId)
      const { error } = await admin.from('convites')
        .insert({ user_id: userId, token_hash: await sha256(codigo) })
      if (error) throw error
      return SITE + '#convite=' + codigo
    }

    if (corpo.acao === 'criar') {
      const nome = typeof corpo.nome === 'string' ? corpo.nome.trim() : ''
      if (nome.length < 1 || nome.length > 60) return resposta(400, { erro: 'nome' }, h)

      const email = `m-${aleatorio(16)}@${DOMINIO_EMAIL}`
      const senha = await hmac(CHAVE_SECRETA, email)
      const { data: novo, error: ec } = await admin.auth.admin.createUser({
        email, password: senha, email_confirm: true,
      })
      if (ec || !novo?.user) {
        return resposta(500, { erro: 'criar_usuario', detalhe: ec?.message ?? '' }, h)
      }
      const { error: ep } = await admin
        .from('perfis').insert({ id: novo.user.id, nome, papel: 'familiar' })
      if (ep) {
        await admin.auth.admin.deleteUser(novo.user.id)
        return resposta(500, { erro: 'criar_perfil', detalhe: ep.message }, h)
      }
      const link = await novoCodigo(novo.user.id)
      return resposta(200, { ok: true, id: novo.user.id, nome, link }, h)
    }

    if (!ehUuid(corpo.user_id)) return resposta(400, { erro: 'user_id' }, h)
    const alvo: string = corpo.user_id
    const { data: perfilAlvo } = await admin
      .from('perfis').select('id, nome').eq('id', alvo).maybeSingle()
    if (!perfilAlvo) return resposta(404, { erro: 'nao_encontrado' }, h)

    if (corpo.acao === 'novo_link') {
      const link = await novoCodigo(alvo)
      return resposta(200, { ok: true, id: alvo, nome: perfilAlvo.nome, link }, h)
    }

    if (corpo.acao === 'bloquear' || corpo.acao === 'desbloquear') {
      if (corpo.acao === 'bloquear' && alvo === quem.user.id) {
        return resposta(400, { erro: 'nao_bloquear_a_si_mesmo' }, h)
      }
      const { error } = await admin
        .from('perfis').update({ ativo: corpo.acao === 'desbloquear' }).eq('id', alvo)
      if (error) return resposta(500, { erro: 'atualizar' }, h)
      return resposta(200, { ok: true, id: alvo }, h)
    }

    return resposta(400, { erro: 'acao_desconhecida' }, h)
  } catch (e) {
    console.error(e)
    return resposta(500, { erro: 'falha' }, h)
  }
})